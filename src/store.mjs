import { ensure, filled, keyOf, validID, validateCriteria, collision } from './core.mjs';
import { validateApplication, validateRegistry, checkUpdate } from './coordination.mjs';

import { progressFiles, readJournal, validateRun } from './journal.mjs';
import { recordedGap } from './openings.mjs';

const lockPath = 'coordination/active-search.json';
const allowed = p => /^applications\/[^/]+\.json$/.test(p);
export async function loadState(read, paths) {
  for (const doc of ['AGENTS.md','CHANGELOG.md','README.md','SKILL.md','docs/registro.md']) {
    ensure(paths.includes(doc), 'Missing private instructions');
  }
  const criteria = validateCriteria(await read('criteria/job-search.json'));
  const registry = await read('coordination/agents.json');
  const schedules = Object.create(null);
  for (const a of registry.agents) {
    ensure(validID(a.id) && a.schedule_path === 'schedules/' + a.id + '.json', 'Bad schedule path');
    if (a.status === 'active') schedules[a.id] = await read(a.schedule_path);
  }
  const lock = await read(lockPath);
  validateRegistry(registry, schedules, lock);
  const entries = [];
  for (const p of paths.filter(p => p.startsWith('applications/') && p !== 'applications/.gitkeep')) {
    ensure(allowed(p), 'Unexpected file in applications');
    const app = validateApplication(await read(p));
    ensure(p === 'applications/' + keyOf(app) + '.json', 'Application path mismatch');
    const clash = collision(app, entries);
    ensure(!clash || clash === 'review', 'Duplicate in ledger');
    entries.push(app);
  }
  const legacyPath = 'reconciliation/legacy-applications.json';
  const legacy = paths.includes(legacyPath) ? (await read(legacyPath)).entries : [];
  ensure(Array.isArray(legacy), 'Incomplete historical ledger');
  for (const old of legacy) {
    keyOf(old);
    ensure(filled(old.status) && filled(old.role) && filled(old.location) && filled(old.url) &&
      (old.additional_job_ids == null || (Array.isArray(old.additional_job_ids) && old.additional_job_ids.every(filled))),
      'Incomplete legacy identity');
  }
  return { criteria, registry, schedules, lock, entries, legacy };
}

const mutation = 'mutation($input: CreateCommitOnBranchInput!) { createCommitOnBranch(input:$input) { commit { oid } } }';

// Optional Node integration. The host supplies an authenticated transport restricted to one repo.
// request(method, path, body?) returns parsed JSON, rejects non-2xx responses and follows no redirects.
export function githubStore({ repo, repoId, request }) {
  ensure(/^[\w-]+\/[\w.-]+$/.test(repo) && !/\/\.{1,2}$/.test(repo) && /^[1-9]\d*$/.test(repoId), 'Pin a repository');
  const route = '/repos/' + repo;
  const cache = new Map();
  async function verifyRepo() {
    const meta = await request('GET', route);
    ensure(String(meta.id) === String(repoId) && meta.full_name === repo && meta.private === true &&
      meta.visibility === 'private' && meta.default_branch === 'main' && meta.archived === false && !meta.fork,
      'Wrong or non-private repository');
  }
  async function snapshot() {
    await verifyRepo();
    const ref = await request('GET', route + '/git/ref/heads/main');
    const revision = ref.object?.sha;
    ensure(filled(revision) && ref.object.type === 'commit', 'Branch not initialized');
    const commit = await request('GET', route + '/git/commits/' + revision);
    const tree = await request('GET', route + '/git/trees/' + commit.tree.sha + '?recursive=1');
    ensure(tree.truncated === false && Array.isArray(tree.tree), 'Incomplete inventory');
    const files = new Map(tree.tree.filter(x => x.type !== 'tree').map(x => [x.path,x]));
    const live=new Set(tree.tree.map(x=>x.sha));
    for(const key of cache.keys())if(!live.has(key))cache.delete(key);
    const read = async path => {
      const item = files.get(path);
      ensure(item?.type === 'blob' && item.mode === '100644' && item.size <= 256 * 1024, 'Invalid data file');
      if (!cache.has(item.sha)) {
        const blob = await request('GET', route + '/git/blobs/' + item.sha);
        ensure(blob.sha === item.sha && blob.encoding === 'base64', 'Invalid response');
        cache.set(item.sha, Buffer.from(blob.content, 'base64').toString('utf8'));
      }
      return JSON.parse(cache.get(item.sha));
    };
    return { ...await loadState(read, [...files.keys()]), private: true, revision, files, readFile: read };
  }
  async function write(path, value, revision, create) {
    const s = await snapshot();
    ensure(s.revision === revision && s.files.has(path) !== create, 'Stale revision or target conflict');
    if (path === lockPath && !create) validateRegistry(s.registry, s.schedules, value);
    else {
      ensure(allowed(path) && path === 'applications/' + keyOf(validateApplication(value)) + '.json', 'Bad path');
      if (create) {
        ensure(value.status === 'reserved' && !collision(value,[...s.entries,...s.legacy]), 'Reserved or ambiguous');
        ensure(s.lock.status === 'active' && s.lock.owner_agent === value.owner_agent &&
          s.lock.run_id === value.run_id, 'Reservation requires current lock');
        if([...s.files.keys()].some(p=>p.startsWith('assessments/') && p.endsWith('.json'))) {
          const journal=await readJournal(s,{decisionsOnly:true});
          ensure(!journal.incompleteAssessments && !recordedGap(value,journal),'Verify outstanding skill gaps before reserving');
        }
      } else {
        const prior = s.entries.find(e => keyOf(e) === keyOf(value));
        ensure(prior, 'Missing history');
        checkUpdate(prior,value);
      }
    }
    return commit({[path]:value}, revision);
  }
  async function report(packet,revision) {
    const s = await snapshot();
    const run = validateRun(packet.run);
    ensure(revision === s.revision && filled(revision),'Stale report');
    const agent=s.registry.agents.find(a=>a.id===run.agent_id && a.status==='active');
    ensure(agent && s.criteria.status==='active','Inactive reporter');
    if (run.kind==='portal') ensure(s.lock.status==='active' && s.lock.run_id===run.run_id &&
      s.lock.owner_agent===agent.owner_agent,'Run does not own the portal');
    else ensure(agent.email_read && s.lock.status==='idle' && !packet.items?.length,'Wait until portal is idle for email observations');
    const prev={};
    for(const kind of ['runs','activity','vacancies','assessments']) {
      const path=kind+'/'+run.run_id+'.json';
      if(s.files.has(path))prev[kind]=await s.readFile(path);
    }
    return commit(progressFiles(packet,prev),revision);
  }
  async function commit(changes,revision) {
    await verifyRepo();
    const input = {
      branch: { repositoryNameWithOwner: repo, refName: 'refs/heads/main' }, expectedHeadOid: revision,
      message: { headline: 'Update private search state' },
      fileChanges: { additions: Object.entries(changes).map(([path,value])=>({
        path, contents: Buffer.from(JSON.stringify(value, null, 2) + '\n').toString('base64')
      })) }
    };
    const result = await request('POST','/graphql',{ query: mutation, variables: { input } });
    const oid = result.data?.createCommitOnBranch?.commit?.oid;
    ensure(!result.errors?.length && filled(oid), 'Write unconfirmed. Reconcile before continuing');
    return oid;
  }
  return { read: snapshot, report, create: (p,v,r) => write(p,v,r,true), update: (p,v,r) => write(p,v,r,false) };
}
