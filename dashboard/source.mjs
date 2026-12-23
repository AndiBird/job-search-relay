import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, realpath, lstat, readdir } from 'node:fs/promises';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { ensure } from '../src/core.mjs';
import { githubStore,loadState } from '../src/store.mjs';
import { validateJournal } from '../src/journal.mjs';

const base = fileURLToPath(new URL('../',import.meta.url));
const docs = ['PROTOCOL_VERSION.json','AGENTS.md','CHANGELOG.md','README.md','SKILL.md','docs/registro.md'];
const groups = ['applications','coordination','criteria','schedules','runs','activity','vacancies','reconciliation'];
export async function observations(s) {
  const journal={runs:[],vacancies:[],activity:[],invalid:0};
  for (const path of s.files.keys()) {
    const match=/^(runs|activity|vacancies)\/([a-zA-Z0-9_-]+)\.json$/.exec(path);
    if (!match) continue;
    const [,kind,id]=match;
    try {
      const doc=validateJournal(kind,await s.readFile(path));
      ensure(doc.run_id===id,'Run identity');
      journal[kind].push(doc);
    } catch(e) {
      if (e.network) throw e;
      journal.invalid++;
    }
  }
  let archiveProvider;
  if(s.files.has('PROTOCOL_VERSION.json')) {
    const pin=await s.readFile('PROTOCOL_VERSION.json');
    if(pin.cv_archive_provider==='drive')archiveProvider='drive';
  }
  return {...s,journal,archiveProvider};
}
export async function localSource(directory) {
  const root=await realpath(directory);
  const rel=relative(await realpath(base),root);
  ensure(isAbsolute(rel)||rel==='..'||rel.startsWith('..'+sep),'Use a private directory outside this project');
  return {kind:'local', async read() {
    const paths=new Map(), digest=createHash('sha256');
    const names=await readdir(root);
    for (const folder of ['docs',...groups]) {
      if (!names.includes(folder))continue;
      const path=resolve(root,folder);
      ensure((await lstat(path)).isDirectory(),'Unsafe directory');
      for(const name of (await readdir(path)).sort()) {
        const key=folder+'/'+name;
        if (name.endsWith('.json') || docs.includes(key))paths.set(key,true);
      }
    }
    for(const doc of docs)if(!doc.includes('/') && names.includes(doc))paths.set(doc,true);
    const readJSON=async path=>{
      const file=resolve(root,path);
      ensure(paths.has(path) && file.startsWith(root+sep),'Unexpected path');
      const info=await lstat(file);
      ensure(info.isFile() && info.size<=256*1024 && await realpath(file)===file,'Unsafe file');
      const data=await readFile(file,'utf8');
      digest.update(path).update(data);
      return JSON.parse(data);
    };
    const data=await loadState(readJSON,[...paths.keys()]);
    const result=await observations({...data,files:paths,readFile:readJSON});
    return {...result,revision:digest.digest('hex')};
  }};
}

export async function githubToken() {
  const token=process.env.JOB_RELAY_TOKEN?.trim();
  if (token) return token;
  const result=await promisify(execFile)('gh',['auth','token','--hostname','github.com'],{timeout:7000,windowsHide:true});
  ensure(result.stdout?.trim(),'GitHub authorization required');
  return result.stdout.trim();
}

// No generic proxy, redirects or mutations. Check privacy and ownership even with a cached head.
export function remoteSource({repo,repoId,token,fetcher=fetch}) {
  ensure(token && /^[\w-]+\/[\w.-]+$/.test(repo) && !/\/\.{1,2}$/.test(repo),'Missing repository or authorization');
  const base='/repos/'+repo;
  const tags=new Map(), bodies=new Map();
  let wait=0, state;
  async function request(method,path) {
    ensure(method==='GET' && (path===base || path.startsWith(base+'/git/')) && !path.includes('..'), 'Read only');
    const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json'};
    if(tags.has(path))headers['If-None-Match']=tags.get(path);
    try {
      const res=await fetcher('https://api.github.com'+path,{method,headers,redirect:'error',signal:AbortSignal.timeout(15000)});
      wait=Math.max(wait,1000*(Number(res.headers.get('x-poll-interval'))||0));
      if(res.status===304&&bodies.has(path))return bodies.get(path);
      if(!res.ok) {
        const remaining=res.headers.get('x-ratelimit-remaining');
        const reset=remaining==='0'?Number(res.headers.get('x-ratelimit-reset'))*1000-Date.now():0;
        const delay=Math.max(60000,reset||0,1000*(Number(res.headers.get('retry-after'))||0));
        throw Object.assign(new Error('GitHub read unavailable'),{delay,denied:[401,403,404].includes(res.status)});
      }
      const body=await res.json();
      if(res.headers.get('etag') && [base,base+'/git/ref/heads/main'].includes(path)){
        tags.set(path,res.headers.get('etag'));bodies.set(path,body);
      }
      return body;
    }catch(e){e.network=true;throw e;}
  }
  const store=githubStore({repo,repoId,request});
  return {kind:'github',get wait(){return wait;},async read() {
    wait=0;
    try {
      if(state) {
        const meta=await request('GET',base);
        if(meta.private!==true || meta.visibility!=='private'||meta.fork||meta.archived!==false ||
            String(meta.id)!==String(repoId)||meta.full_name!==repo||meta.default_branch!=='main')
          throw Object.assign(new Error('Check repository identity'),{denied:true});
        const ref=await request('GET',base+'/git/ref/heads/main');
        if(ref.object?.type==='commit'&&ref.object.sha===state.revision)return state;
      }
      state=await observations(await store.read());
      return state;
    } catch(e) {
      if(e.denied || !e.network) {
        state=null;tags.clear();bodies.clear();e.denied=true;
      }
      throw e;
    }
  }};
}
