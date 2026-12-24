#!/usr/bin/env node
import { readFile, readdir, realpath, mkdir, lstat, copyFile, constants, chmod } from 'node:fs/promises';
import { join, relative, isAbsolute, resolve, dirname, basename, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensure, triage, digest, evaluate, collision } from './src/core.mjs';
import { loadState } from './src/store.mjs';
import { readJournal } from './src/journal.mjs';
import { project } from './dashboard/model.mjs';
import { insights } from './src/insights.mjs';
import { recordedGap } from './src/openings.mjs';
import { criteria, jobs, previous } from './examples/demo.mjs';

const root = await realpath(dirname(fileURLToPath(import.meta.url)));
const inside = path => {
  const r = relative(root, path);
  return !isAbsolute(r) && r !== '..' && !r.startsWith('..' + sep);
};
async function init(dir) {
  const path = resolve(dir);
  const parent = await realpath(dirname(path));
  ensure(!inside(path) && !inside(join(parent, basename(path))), 'Use a path outside the project');
  const dest = await mkdir(path, { mode: 0o700 }).then(() => realpath(path));
  ensure(!inside(dest), 'Unsafe destination');
  const copy = async (from, to) => {
    const info = await lstat(from);
    if (info.isDirectory()) {
      await mkdir(to, { mode: 0o700 });
      for (const child of await readdir(from)) await copy(join(from,child), join(to,child));
    } else {
      ensure(info.isFile(), 'Unexpected template file');
      await copyFile(from, to, constants.COPYFILE_EXCL);
      await chmod(to, 0o600);
    }
  };
  const source = join(root,'template');
  for (const p of await readdir(source)) await copy(join(source,p), join(dest,p));
  await mkdir(join(dest,'docs'), { mode: 0o700 });
  for (const p of ['SKILL.md','SKILL.es.md','AGENTS.md','LICENSE','NOTICE',
    'docs/registro.md','docs/registro.en.md','docs/actividad.md','docs/actividad.en.md',
    'docs/panel.md','docs/panel.en.md']) {
    await copy(join(root,p), join(dest,p));
  }
  return { created: true, criteria: 'draft', agent: 'pending', submissions: false };
}
async function json(file) {
  const info = await lstat(file);
  ensure(info.isFile() && info.size <= 256 * 1024, 'Expected a small, regular JSON file');
  try { return JSON.parse(await readFile(file,'utf8')); } catch { throw new Error('Invalid JSON input'); }
}
async function snapshot(dir,cmd) {
  const base = await realpath(dir);
  ensure(!inside(base), 'Use your private folder outside the public project');
  const paths = await readdir(base);
  for (const d of ['applications','coordination','schedules','criteria','docs']) {
    ensure((await lstat(join(base,d))).isDirectory(), 'Missing folder or unsafe link');
    for (const p of await readdir(join(base,d))) paths.push(d + '/' + p);
  }
  const includeJournal=cmd==='insights'||cmd==='review';
  for (const name of ['reconciliation',...(includeJournal?['runs','activity','vacancies','assessments']:[])]) {
    if(!paths.includes(name))continue;
    const folder = join(base,name);
    ensure((await lstat(folder)).isDirectory(),'Unsafe folder');
    for(const p of await readdir(folder)) paths.push(name+'/'+p);
  }
  const readFile=p=>json(join(base,p));
  const state=await loadState(readFile,paths);
  if(includeJournal)state.journal=await readJournal({files:new Set(paths),readFile},{decisionsOnly:cmd==='review'});
  return state;
}
async function main([cmd, dir, input, to]) {
  if (cmd === 'demo') return triage(criteria, jobs, previous).map(({ job, ...verdict }) =>
    ({ company: job.company, job_id: job.job_id, ...verdict }));
  if (!cmd || cmd === '--help') return ['demo','init PRIVATE_DIR','check PRIVATE_DIR',
    'review PRIVATE_DIR JOB.json','digest PRIVATE_DIR [UTC]','insights PRIVATE_DIR [YYYY-MM-DD [YYYY-MM-DD]]'];
  ensure(dir && ['init','check','review','digest','insights'].includes(cmd), 'See node relay.mjs --help');
  if (cmd === 'init') return init(dir);
  const s = await snapshot(dir,cmd);
  if (cmd === 'insights') return insights(project(s),{from:input,to});
  const all = [...s.entries, ...s.legacy.filter(x => !['duplicate','hold'].includes(collision(x,s.entries)) &&
    !s.entries.some(current=>['duplicate','hold'].includes(collision(current,[x]))))];
  if (cmd === 'check') return { valid: true, criteria: s.criteria.status, lock: s.lock.status,
    active_agents: s.registry.agents.filter(a => a.status === 'active').length, applications: all.length };
  if (cmd === 'digest') return digest(all,input);
  ensure(input, 'Provide a job JSON file');
  const job=await json(input);
  const result=evaluate(s.criteria,job,[...s.entries,...s.legacy]);
  if(result.decision==='shortlist') {
    if(s.journal.incompleteAssessments)return {decision:'review',reasons:['assessments'],matches:[]};
    if(recordedGap(job,s.journal))return {decision:'skip',reasons:['skills'],matches:[]};
  }
  return result;
}
try {
  console.log(JSON.stringify(await main(process.argv.slice(2)), null, 2));
} catch (e) {
  console.error(e.code || (e.constructor === Error ? e.message : 'Invalid data or configuration'));
  process.exitCode = 1;
}
