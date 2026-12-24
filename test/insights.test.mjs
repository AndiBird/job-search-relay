import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {progressFiles,readJournal,validateAssessments,validateJournal} from '../src/journal.mjs';
import {insights} from '../src/insights.mjs';
import {evaluate} from '../src/core.mjs';
import {project} from '../dashboard/model.mjs';
import {localSource} from '../dashboard/source.mjs';
import {demoSource} from '../dashboard/demo.mjs';
import {criteria,jobs} from '../examples/demo.mjs';

const before='2026-05-07T04:59:59Z', after='2026-05-07T05:00:00Z';
const header={schema_version:1,agent_id:'agent-1',run_id:'shift'};
const run={...header,started_at:before,updated_at:after,kind:'portal',stage:'evaluating',status:'running'};
const job={id:'j',company:'Luna',role:'Analyst',url:'https://jobs.example/1',ats:'demo',job_id:'one',
  decision:'skip',reason:'Mandatory Python is undocumented.',at:before};
const criterion=(criterion,outcome='excluded',proof='Evidence from listing')=>({criterion,outcome,proof});
const near={id:'j',filters:[criterion('skills')],near_match:{
  met:[{name:'SQL',proof:'Stock report project in approved profile.'}],
  missing_required:[{name:'Python',proof:'Required for export scripts. No approved example.'}],optional:['dbt']}};
function fixture(items,assessments) {
  const files=progressFiles({run,items,assessments});
  const journal={runs:[run],vacancies:[files['vacancies/shift.json']],assessments:[files['assessments/shift.json']],activity:[],invalid:0};
  return {journal,criteria,registry:{agents:[{id:'agent-1',owner_agent:'X',status:'active'}]},
    lock:{status:'idle'},schedules:{},entries:[]};
}
const counts=rows=>rows.map(({name,count})=>[name,count]);

test('optional assessment is append-only, keeps original v1.1 JSON and needs documented mandatory gaps',()=>{
  const base=progressFiles({run,items:[job]});
  const files=progressFiles({run,items:[job],assessments:[near]});
  const path='assessments/shift.json';
  for(const [name,doc] of Object.entries(base))assert.deepEqual(files[name],doc);
  const previous={runs:run,vacancies:files['vacancies/shift.json'],assessments:files[path]};
  const extra={...job,id:'two',decision:'review'};
  const updated=progressFiles({run,items:[extra],assessments:[{id:'two',filters:[criterion('salary','pending')]}]},previous);
  assert.deepEqual(updated[path].items[0],near);
  assert.equal(updated[path].items.length,2);
  assert.throws(()=>progressFiles({run,assessments:[near]},previous));
  assert.throws(()=>progressFiles({run:{...run,kind:'email'},assessments:[near]}));
  assert.throws(()=>progressFiles({run,items:[{...job,url:undefined}],assessments:[near]}));
  assert.throws(()=>progressFiles({run,items:[{...job,decision:'review'}],assessments:[near]}));
  for(const change of [
    {id:'other'}, {filters:[]}, {filters:[criterion('experience')]}, {filters:[criterion('skills','pending')]},
    {filters:[criterion('skills'),criterion('salary')]},{filters:[criterion('skills'),criterion('skills')]},
    {filters:[criterion('skills','excluded','')]},{filters:[criterion('skills','excluded','a@jobs.example')]},
    {aliases:['https://jobs.example/one?token=x']},{additional_job_ids:['']},{untrusted:'hidden'}
  ]) assert.throws(()=>fixture([job],[{...near,...change}]));
  for(const change of [{met:[]},{missing_required:[]},{optional:[' PYTHON ']},{met:[{name:'SQL',proof:''}]},
    {met:[{name:'SQL',proof:'https://jobs.example/cv'}]},{optional:['x@y.example']},{cv:'hidden'}])
    assert.throws(()=>fixture([job],[{...near,near_match:{...near.near_match,...change}}]));
  assert.equal(evaluate(criteria,{...jobs[0],...near}).decision,'skip');
  assert.equal(evaluate(criteria,{...jobs[0],near_match:near.near_match}).decision,'skip');
});

test('radar counts openings once through chained aliases, alternative IDs and duplicate sightings',()=>{
  const items=[job,{...job,id:'k',job_id:'two',url:'https://jobs.example/2'},
    {...job,id:'m',job_id:'three',url:'https://jobs.example/3',at:after},
    {...job,id:'n',job_id:'four',url:'https://jobs.example/4'},
    {...job,id:'dupe',job_id:'four',decision:'duplicate',url:'https://jobs.example/4',at:after}];
  const more={...near.near_match,missing_required:[{name:' PYTHON ',proof:'Required in task list.'},{name:'C++',proof:'Required for reports.'}]};
  const state=fixture(items,[near,{...near,id:'k'},{...near,id:'m',aliases:[job.url],additional_job_ids:['two']},
    {...near,id:'n',near_match:more}]);
  const projected=project(state);
  assert.equal(projected.vacancies.length,2);
  const r=insights(projected);
  assert.equal(r.nearMatches.length,2);
  assert.deepEqual(counts(r.radar),[['Python',2],['C++',1]]);
  assert.equal(r.radar[0].examples[0].url,'https://jobs.example/3');
  assert.equal(r.radar[0].examples[0].proof,near.near_match.missing_required[0].proof);
  assert.deepEqual(counts(r.excluded),[['skills',2]]);
  assert.equal(insights(projected,{agent:'Y'}).classified,0);
  state.entries=[{...job,owner_agent:'X',status:'submitted',submitted_on:after,updated_at:after}];
  assert.equal(insights(project(state)).nearMatches.length,1);
  state.legacy=[{...items[3],status:'submitted',owner_agent:'X'}];
  assert.equal(insights(project(state)).nearMatches.length,0);
});

test('inclusive local dates, revised decisions across agents, mixed filters, ties and incomplete history',()=>{
  const mixed={...job,id:'two',job_id:'two',url:'https://jobs.example/2',reason:'Salary and experience',at:after};
  const state=fixture([job,mixed,{...job,id:'old',job_id:'old',url:'https://jobs.example/old'},
    {...job,id:'none',job_id:null,url:null,ats:null}],[near,{id:'two',filters:[
      criterion('salary'),criterion('experience'),criterion('contract','unreported'),criterion('location','pending')]}]);
  const other={...header,run_id:'new',agent_id:'agent-2'};
  state.registry.agents.push({id:other.agent_id,owner_agent:'Y',status:'active'});
  state.journal.runs.push({...run,...other});
  state.journal.vacancies.push({...other,items:[{...job,decision:'review',reason:'Check hours',at:after}]});
  state.journal.assessments.push({...other,items:[{id:'j',filters:[criterion('schedule','pending')]}]});
  const data=project(state), all=insights(data);
  assert.deepEqual(counts(all.excluded),[['experience',1],['salary',1]]);
  assert.deepEqual(counts(all.pending),[['location',1],['schedule',1]]);
  assert.deepEqual(counts(all.unreported),[['contract',1]]);
  assert.equal(all.unclassified.length,1);
  assert.equal(all.unidentified,1);
  assert.equal(all.radar.length,0);
  assert.equal(insights(data,{agent:'X'}).radar.length,0);
  assert.equal(insights(data,{agent:'Y'}).pending[0].name,'schedule');
  const earlier=insights(data,{from:'2026-05-06',to:'2026-05-06'});
  assert.equal(earlier.classified,1);
  assert.equal(earlier.nearMatches[0].company,'Luna');
  assert.equal(insights(data,{from:'2026-05-08'}).classified,0);
  assert.throws(()=>insights(data,{from:'2026-02-29'}));
  assert.throws(()=>insights(data,{from:'2026-05-08',to:'2026-05-07'}));
});

test('dashboard demo uses validated observations and ranks only mandatory skills',async()=>{
  let now=Date.parse(after);
  const source=demoSource(()=>now);
  now+=24000;
  const s=await source.read();
  const jobs=validateJournal('vacancies',s.journal.vacancies[0]);
  validateAssessments(s.journal.assessments[0],jobs);
  const data=project(s,now);
  assert.deepEqual(counts(insights(data).radar),[['Python',2],['dbt',1]]);
  assert.deepEqual(data.applications.filter(a=>a.advance).map(a=>a.advance),['virtual_interview']);
  assert(!JSON.stringify(data).includes('demo-round-1'));
});

test('CLI reads the same period without exposing criteria or mutating files, a bad extension leaves the journal visible',async t=>{
  const root=await mkdtemp(join(tmpdir(),'relay-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const dir=join(root,'private');
  const command=(cmd,...args)=>JSON.parse(execFileSync(process.execPath,['relay.mjs',cmd,dir,...args]));
  command('init');
  const files=progressFiles({run,items:[job],assessments:[near]});
  for(const [path,doc] of Object.entries(files))await writeFile(join(dir,path),JSON.stringify(doc));
  await writeFile(join(dir,'criteria/job-search.json'),JSON.stringify({...criteria,notes:'DONT_SHOW'}));
  const source=await localSource(dir), snapshot=await source.read();
  const result=command('insights','2026-05-06','2026-05-06');
  assert.equal(result.radar[0].count,1);
  assert.deepEqual(result,insights(project(snapshot),{from:'2026-05-06',to:'2026-05-06'}));
  assert(!JSON.stringify(result).includes('DONT_SHOW'));
  assert.equal((await source.read()).revision,snapshot.revision);
  const input=join(root,'job.json');
  await writeFile(input,JSON.stringify({...jobs[0],aliases:[job.url]}));
  assert.equal(command('review',input).decision,'skip');
  await writeFile(join(dir,'assessments/shift.json'),JSON.stringify({...header,agent_id:'unknown',items:[near]}));
  const invalid=project(await source.read());
  assert.equal(invalid.invalid,1);
  assert.equal(invalid.vacancies.length,1);
  assert.equal(insights(invalid).unclassified.length,1);
  assert.equal(insights(invalid).radar.length,0);
});

test('read-only compatibility handles trailing slashes without editing, relaxing writes or accepting unsafe links',async()=>{
  const row={...job,url:'https://jobs.example/listing/'};
  const original={...header,items:[row]};
  const docs={'vacancies/shift.json':original};
  const read=()=>readJournal({files:new Set(Object.keys(docs)),readFile:async path=>docs[path]});
  const journal=await read();
  assert.equal(journal.vacancies[0].items[0].url,'https://jobs.example/listing');
  assert.equal(row.url,'https://jobs.example/listing/');
  assert.throws(()=>progressFiles({run,items:[row]}),/clean public URLs/);
  for (const url of ['http://jobs.example/x/','https://jobs.example/x?token=bad/','https://jobs.example/x?utm_medium=test/']) {
    row.url=url;
    assert.equal((await read()).invalid,1);
  }
});

test('reviewed historical labels reference existing reasons only and cannot manufacture near matches',()=>{
  const item={id:job.id,filters:[{criterion:'skills',outcome:'excluded'}]};
  const doc={...header,origin:'recorded_reason',items:[item]};
  const state=fixture([job],[near]);
  const validate=changes=>validateAssessments({...doc,...changes},state.journal.vacancies[0]);
  state.journal.assessments=[validate({})];
  const report=insights(project(state));
  assert.equal(report.excluded[0].examples[0].proof,job.reason);
  assert.equal(report.radar.length,0);
  assert.equal(item.filters[0].proof,undefined);
  assert.throws(()=>validate({items:[near]}));
  assert.throws(()=>validate({items:[{...item,filters:[criterion('skills')]}]}));
  assert.throws(()=>validate({items:[{...item,id:'unknown'}]}));
  assert.throws(()=>validate({origin:'generated'}));
});
