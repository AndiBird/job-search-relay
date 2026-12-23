import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,cp,rm,writeFile,mkdir,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {get} from 'node:http';
import {demoSource} from '../dashboard/demo.mjs';
import {localSource} from '../dashboard/source.mjs';
import {serve} from '../dashboard/server.mjs';
import {project,nextRoutine} from '../dashboard/model.mjs';
import {progressFiles,validateRun} from '../src/journal.mjs';
const now=Date.parse('2026-04-21T15:00:00Z');
const at=new Date(now).toISOString();
const run={schema_version:1,run_id:'start',agent_id:'agent-1',kind:'portal',started_at:at,updated_at:at,
  status:'running',stage:'searching'};
const candidate={id:'a',at,company:'Example',role:'Support',reason:'Office only',decision:'skip'};

test('new optional journals validate identities, URLs, timestamps and append-only IDs',()=>{
  const files=progressFiles({run,items:[candidate]});
  const prev={runs:run,vacancies:files['vacancies/start.json']};
  const more=progressFiles({run,items:[{...candidate,id:'b'}]},prev);
  assert.equal(more['vacancies/start.json'].items.length,2);
  for (const change of [{},{id:'c',reason:'person@example.org'},{id:'d',reason:''},{id:'e',at:'2020-01-01T00:00:00Z'},
    {id:'f',url:'https://example.org/job?token=x'},{id:'g',mail:'hello'}])
    assert.throws(()=>progressFiles({run,items:[{...candidate,...change}]},prev));
  assert.throws(()=>validateRun({...run,stage:'finished'}));
  assert.throws(()=>validateRun({...run,run_id:'../path'}));
  assert.throws(()=>progressFiles({run},{runs:{...run,status:'finished',stage:'finished'}}));
  assert.throws(()=>progressFiles({run},{runs:{...run,agent_id:'agent-2'}}));
});

test('today, unique records, pause, attribution, stale state and no optimistic sends',async()=>{
  let time=now;
  const source=demoSource(()=>time);
  const s=await source.read(), d=project(s,now);
  assert.equal(d.totals.found.total,7);
  assert.equal(d.totals.submitted.today,1);
  assert.equal(d.totals.conversion,33.3);
  assert.equal(d.agents[0].state,'searching');
  assert.equal(d.agents[1].metrics.submitted.total,1);
  assert.equal(project(s,now+301000).agents[0].state,'stale');
  s.lock.status='idle';
  s.criteria.status='paused';
  s.entries[0].status='uncertain';
  const fresh=project(s,now);
  assert(fresh.paused);
  assert.equal(fresh.agents[0].state,'idle');
  assert.equal(fresh.totals.submitted.total,2);
  time+=4000;
  assert.equal(project(await source.read(),time).totals.found.total,8);
  time+=24000;
  assert.equal(project(await source.read(),time).busy,false);
});

test('reconciliation reads dates without inventing times and prefers a current canonical entry',async()=>{
  const s=await demoSource(()=>now).read();
  const old={...s.entries[0],submitted_on:'2026-04-21',history:[],status:'submitted',additional_job_ids:['alias-01']};
  s.entries=[];s.legacy=[old];s.journal.vacancies=[];
  assert.deepEqual(project(s,now).totals.submitted,{today:1,total:1});
  s.entries.push({...old,job_id:'alias-01',url:'https://example.org/moved',status:'interview'});
  const d=project(s,now);
  assert.equal(d.applications.length,1);
  assert.equal(d.applications[0].legacy,false);
  assert.equal(d.totals.interview.total,1);
});

test('private receipt, salary expectation, credentials and storage refs stay out of the view',async()=>{
  const s=await demoSource(()=>now).read();
  const app=s.entries[0],hidden='DO_NOT_DISPLAY';
  app.receipt=hidden;app.vacancy_details.salary_expectation_submitted=hidden;
  app.vacancy_details.cv_sent_archive.ref=hidden;
  s.criteria.notes=hidden;s.registry.agents[0].mandate=hidden;
  app.url='https://example.org/?token='+hidden;
  assert(!JSON.stringify(project(s,now)).includes(hidden));
  s.archiveProvider='drive';
  assert.match(project(s,now).applications[0].details.archiveURL,/^https:\/\/drive\.google\.com\/file\/d\//);
  app.vacancy_details.cv_sent_archive.private_verified=false;
  assert(!project(s,now).applications[0].details.archiveURL);
});

test('schedule respects local dates, expired windows and missing DST hours',()=>{
  const routine={status:'active',type:'portal',from:'2026-01-01',through:null,days:[7],local_time:'02:30'};
  const schedule={timezone:'America/New_York',routines:[routine]};
  const before=Date.parse('2026-03-08T06:00:00Z');
  assert.equal(nextRoutine(schedule,before).at,'2026-03-15T06:30:00.000Z');
  routine.through='2026-03-09';
  assert.equal(nextRoutine(schedule,before),null);
});

test('existing local directory is read without migrations, symlinks fail and bad journal entries are isolated',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'relay-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  await cp('template',dir,{recursive:true});
  await mkdir(join(dir,'docs'));
  for(const path of ['AGENTS.md','SKILL.md','docs/registro.md'])await writeFile(join(dir,path),'ok');
  await rm(join(dir,'activity'),{recursive:true});
  const source=await localSource(dir);
  assert.equal(project(await source.read()).runs.length,0);
  await writeFile(join(dir,'runs/start.json'),JSON.stringify(run));
  await writeFile(join(dir,'runs/invalid.json'),'{');
  assert.equal(project(await source.read()).invalid,1);
  await assert.rejects(localSource('./template'));
  if(process.platform!=='win32'){
    await symlink(join(dir,'criteria/job-search.json'),join(dir,'applications/fake.json'));
    await assert.rejects(source.read());
  }
});
test('loopback, temporary session, anti-rebinding, read-only endpoints and shared event stream',async t=>{
  const source=demoSource();
  let reads=0;
  const app=await serve({kind:'demo',async read(){reads++;return source.read();}});
  t.after(app.close);
  const {origin,hostname,hash}=new URL(app.url);
  const token=hash.slice(1);
  assert.equal(hostname,'127.0.0.1');
  const page=await fetch(origin);
  assert.equal(page.headers.get('cache-control'),'no-store');
  assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/);
  assert.match(page.headers.get('content-security-policy'),/img-src 'self';/);
  for(const name of ['pico.webp','pico-still.webp']){
    const picture=await fetch(origin+'/'+name);
    assert.equal(picture.headers.get('content-type'),'image/webp');
    assert.equal(Buffer.from(await picture.arrayBuffer()).toString('ascii',8,12),'WEBP');
  }
  assert.equal((await fetch(origin+'/docs/panel.webp')).status,404);
  assert(!(await page.text()).includes(token));
  assert.equal((await fetch(origin+'/events')).status,401);
  assert.equal((await fetch(origin+'/events',{headers:{origin:'https://example.org'}})).status,403);
  assert.equal((await fetch(origin+'/events',{method:'POST'})).status,405);
  assert.equal((await fetch(origin+'/criteria/job-search.json')).status,404);
  const status=await new Promise((resolve,reject)=>get(origin,{headers:{host:'other.test'}},r=>{
    r.resume();resolve(r.statusCode);
  }).on('error',reject));
  assert.equal(status,403);
  assert.equal(reads,0);
  for(let i=0;i<2;i++){
    const controller=new AbortController();
    const events=await fetch(origin+'/events',{headers:{Authorization:'Bearer '+token},signal:controller.signal});
    assert.match(events.headers.get('content-type'),/event-stream/);
    const reader=events.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer='';
    while(!buffer.includes('data: ')||!buffer.endsWith('\n\n'))buffer+=(await reader.read()).value;
    assert(!buffer.includes(token));
    assert.equal(JSON.parse(buffer.split('data: ')[1]).data.applications.length,3);
    controller.abort();
  }
  assert.equal(reads,1);
});
