import test from 'node:test';
import assert from 'node:assert/strict';
import { criteria, jobs } from '../examples/demo.mjs';
import { keyOf } from '../src/core.mjs';
import { githubStore } from '../src/store.mjs';
import { acquire, release, reserve, transition, verifyReservation } from '../src/coordination.mjs';

const at = '2026-06-02T10:00:00Z';
const now = () => at;
const repo = 'sample/private';
const job = jobs[0];
const approval = rev => ({revision:rev, approval_ref:'grant-1', key:keyOf(job), approved_packet:true, within_scope:true});

function simulatedGitHub() {
  const meta = { id:7, full_name:repo, visibility:'private', private:true, default_branch:'main', archived:false, fork:false };
  const reg = { schema_version:1, default_buffer_minutes:15, updated_at:at, agents:['a','b'].map(id => ({
    id, owner_agent:id.toUpperCase(), status:'active', schedule_path:'schedules/' + id + '.json',
    mode:'review', email_read:false, mandate:null
  })) };
  const data = {
    'AGENTS.md':'', 'CHANGELOG.md':'', 'README.md':'', 'SKILL.md':'', 'docs/registro.md':'',
    'criteria/job-search.json':structuredClone(criteria), 'coordination/agents.json':reg,
    'coordination/active-search.json':{status:'idle', owner_agent:null,run_id:null,acquired_at:null,updated_at:null},
    'schedules/a.json':{agent:'A',timezone:'UTC',updated_at:at,routines:[]},
    'schedules/b.json':{agent:'B',timezone:'UTC',updated_at:at,routines:[]}
  };
  let head = 1;
  const blobs = new Map();
  const calls = [];
  const options = { truncated:false, failure:false };
  function getVersion() { return 'revision-' + head; }
  const request = async (method, path, body) => {
    calls.push([method,path]);
    if (method === 'POST') {
      assert.equal(path,'/graphql');
      const i = body.variables.input;
      assert.equal(i.branch.repositoryNameWithOwner,repo);
      assert.equal(i.branch.refName,'refs/heads/main');
      if (i.expectedHeadOid !== getVersion()) return {errors:[{message:'Changed head'}]};
      const file = i.fileChanges.additions[0];
      data[file.path] = JSON.parse(Buffer.from(file.contents,'base64'));
      head++;
      if (options.failure) throw new Error('Connection lost after commit');
      return {data:{createCommitOnBranch:{commit:{oid:getVersion()}}}};
    }
    assert.equal(method,'GET');
    assert(path.startsWith('/repos/' + repo));
    const p = path.slice(('/repos/' + repo).length);
    if (!p) return meta;
    if (p === '/git/ref/heads/main') return {object:{type:'commit',sha:getVersion()}};
    if (p.startsWith('/git/commits/')) return {tree:{sha:'tree'}};
    if (p === '/git/trees/tree?recursive=1') return {truncated:options.truncated,tree:Object.entries(data).map(([path,v])=>{
      const content = Buffer.from(JSON.stringify(v)).toString('base64');
      const sha = 'f' + blobs.size;
      blobs.set(sha,{content,sha,encoding:'base64'});
      return {path,mode:'100644',type:'blob',size:content.length,sha};
    })};
    if (p.startsWith('/git/blobs/')) return blobs.get(p.split('/').at(-1));
    throw new Error('Unexpected path');
  };
  const store = githubStore({repo,repoId:7,request});
  return {store,meta,reg,data,calls,options,getVersion,advance:()=>{head++;}};
}
test('racing agents cannot both claim the portal', async () => {
  const {store} = simulatedGitHub();
  const results = await Promise.allSettled(['a','b'].map(id => acquire(store,id,id+'-run',now)));
  assert.equal(results.filter(r => r.status === 'fulfilled').length,1);
  assert.equal((await store.read()).lock.status,'active');
});
test('another owner, a stale run or an open tab cannot release', async () => {
  const {store} = simulatedGitHub();
  await acquire(store,'a','run',now);
  for (const [id,run,closed] of [['b','run',true],['a','other',true],['a','run',false]])
    await assert.rejects(release(store,id,run,closed,at));
  await release(store,'a','run',true,at);
  assert.equal((await store.read()).lock.status,'idle');
});
test('only one reservation survives a simultaneous duplicate', async () => {
  const {store} = simulatedGitHub();
  const s = await acquire(store,'a','r',now);
  const results = await Promise.allSettled([job,jobs[1]].map(j => reserve(store,'a','r',j,approval(s.revision),at)));
  const won = results.filter(r => r.status === 'fulfilled');
  assert.equal(won.length,1);
  const ticket = won[0].value;
  await verifyReservation(store,'a','r',ticket,at);
  const outcome = transition(ticket.entry, {status:'uncertain',at,evidence:'No receipt after click'});
  const rev = await store.update(ticket.path,outcome,ticket.revision);
  await assert.rejects(reserve(store,'a','r',job,approval(rev),at));
  assert.equal((await store.read()).entries.length,1);
});
test('changed criteria after reservation invalidate the final check', async () => {
  const {store,advance,data} = simulatedGitHub();
  const s = await acquire(store,'a','r',now);
  const ticket = await reserve(store,'a','r',job,approval(s.revision),at);
  data['criteria/job-search.json'].status = 'paused';
  advance();
  await assert.rejects(verifyReservation(store,'a','r',ticket,at),/changed/);
});
test('inactive agents, conflicting schedules and missing schedules stop before writes', async () => {
  for (const edit of [
    f => { f.reg.agents[0].status = 'pending'; },
    f => { delete f.data['schedules/b.json']; },
    f => { f.reg.agents[1].owner_agent = 'A'; },
    f => { f.data['schedules/b.json'].routines.push({
      name:'regular', type:'portal', status:'active', days:[2], local_time:'10:00',from:'2026-01-01',through:null
    }); }
  ]) {
    const f = simulatedGitHub();
    edit(f);
    await assert.rejects(acquire(f.store,'a','r',now));
    assert(!f.calls.some(([m])=>m === 'POST'));
  }
});
test('no writes on a public, moved, truncated or forked repository', async () => {
  for (const mutate of [f=>f.meta.private=false,f=>f.meta.id=8,f=>f.meta.fork=true,f=>f.options.truncated=true]) {
    const f = simulatedGitHub();
    mutate(f);
    await assert.rejects(acquire(f.store,'a','r',now));
    assert(!f.calls.some(([m])=>m === 'POST'));
  }
});
test('no retry after ambiguous response', async () => {
  const f = simulatedGitHub();
  f.options.failure = true;
  await assert.rejects(acquire(f.store,'a','r',now));
  await assert.rejects(acquire(f.store,'b','r2',now));
  assert.equal(f.calls.filter(([m])=>m==='POST').length,1);
  assert.equal((await f.store.read()).lock.run_id,'r');
});
test('research-only and absent approval cannot reserve', async () => {
  for (const mode of ['research','review']) {
    const f = simulatedGitHub();
    f.reg.agents[0].mode = mode;
    const s = await acquire(f.store,'a','r',now);
    const p = approval(s.revision);
    if (mode === 'review') p.approved_packet = false;
    await assert.rejects(reserve(f.store,'a','r',job,p,at),/approval/);
  }
});
test('delegation expires even if the ledger does not change', async () => {
  const f = simulatedGitHub();
  Object.assign(f.reg.agents[0],{mode:'delegated',mandate:{expires_at:'2026-06-02T10:01:00Z',
    approval_ref:'grant-1',scope:'sample',max_per_day:1,criteria_updated_at:criteria.updated_at}});
  const s = await acquire(f.store,'a','r',now);
  const t = await reserve(f.store,'a','r',job,approval(s.revision),at);
  const second = {...job, company:'Other', job_id:'S-2', url:'https://jobs.example/S-2'};
  await assert.rejects(reserve(f.store,'a','r',second,{...approval(t.revision),key:keyOf(second)},at),/cap/);
  await assert.rejects(verifyReservation(f.store,'a','r',t,'2026-06-02T10:01:00Z'),/expired/);
});
test('changing the owner or erasing history is blocked on update', async () => {
  const f = simulatedGitHub();
  const s = await acquire(f.store,'a','r',now);
  const t = await reserve(f.store,'a','r',job,approval(s.revision),at);
  const sent = transition(t.entry,{status:'submitted',at,evidence:'receipt-4',submitted_on:at,
    salary_expectation_submitted:'USD 2600 per month'});
  for (const bad of [{...sent,owner_agent:'B'},{...sent,history:[]},{...sent,role:'Changed'}]) {
    await assert.rejects(f.store.update(t.path,bad,t.revision),/preserved/);
  }
  await f.store.update(t.path,sent,t.revision);
  assert.equal((await f.store.read()).entries[0].vacancy_details.salary_expectation_submitted,'USD 2600 per month');
});
test('an extra private field or raw archive link cannot enter a reservation', async () => {
  const f = simulatedGitHub();
  const s = await acquire(f.store,'a','r',now);
  for (const fields of [{email:'private'}, {cv_sent_archive:{ref:'https://archive.example/file',filename:'cv.pdf',private_verified:true}}]) {
    const withExtra = {...job,vacancy_details:{...job.vacancy_details,...fields}};
    await assert.rejects(reserve(f.store,'a','r',withExtra,approval(s.revision),at));
  }
  assert.equal((await f.store.read()).entries.length,0);
});
