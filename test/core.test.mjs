import test from 'node:test';
import assert from 'node:assert/strict';
import { criteria, jobs, previous } from '../examples/demo.mjs';
import { cleanURL, collision, keyOf, triage, evaluate, digest, utc } from '../src/core.mjs';
import { transition, validateApplication, busyAt } from '../src/coordination.mjs';

const copy = structuredClone;
const assess = (edit, rules = copy(criteria)) => {
  const j = copy(jobs[0]);
  edit(j, rules);
  return evaluate(rules,j,previous).decision;
};
test('six different decisions, zero network', () => {
  assert.deepEqual(triage(criteria,jobs,previous).map(r => r.decision),
    ['shortlist','duplicate','review','skip','hold','risk']);
});
test('a preference never offsets a hard exclusion', () => {
  assert.equal(assess(j => { j.evidence.oncall = {value:'yes', proof:'Weekend shifts required'}; }), 'skip');
});
test('missing proof is not a yes', () => {
  assert.equal(assess(j => { delete j.evidence.location.proof; }), 'review');
  assert.equal(assess(j => { j.evidence.skills.value = 'no'; }), 'skip');
});
test('draft and pause prevent shortlists', () => {
  for (const status of ['draft','paused']) assert.equal(assess((j,c) => { c.status = status; }), 'hold');
});
test('no official ID, no verified vacancy or no check for risks', () => {
  assert.equal(assess(j => { j.job_id = ''; }), 'review');
  assert.equal(assess(j => { j.verified = false; }), 'review');
  assert.equal(assess(j => { delete j.flags; }), 'risk');
});
test('unit, boundary and range checks', () => {
  const salary = patch => assess(j => Object.assign(j.vacancy_details.salary_posted,patch));
  for (const p of [{min:1800},{currency:'EUR'},{basis:'total'},{period:'week'},{proof:''},{min:3100}])
    assert.equal(salary(p),'review');
  assert.equal(salary({min:1000,max:1800}),'skip');
  assert.equal(salary({min:2000,max:2000}),'shortlist');
  assert.equal(assess((j,c) => {
    c.compensation.inclusive = false;
    Object.assign(j.vacancy_details.salary_posted,{min:2000,max:2000});
  }),'skip');
});
test('explicit exception only for absent salary', () => {
  const c = copy(criteria);
  c.compensation.unknown = 'allow';
  assert.equal(evaluate(c,jobs[2]).decision,'shortlist');
  assert.equal(assess(j => { j.vacancy_details.salary_posted.currency = 'EUR'; },c),'review');
});
test('different employer and ATS IDs can share a canonical link', () => {
  assert.equal(cleanURL('https://jobs.example/7/?utm_medium=test&job=7#details'),'https://jobs.example/7?job=7#details');
  assert.equal(collision({...jobs[1], company:'Other', job_id:'Q3'}, [jobs[0]]),'duplicate');
  assert.equal(collision({...jobs[1], url:'https://alt.example/9', job_id:'Q3'}, [jobs[0]]),'review');
  assert.equal(collision({...jobs[1], url:'https://alt.example/9', aliases:[jobs[0].url], job_id:'Q3'}, [jobs[0]]),'duplicate');
  assert.equal(keyOf(jobs[2]), 'rio-nube--example--r-12');
});
test('reject unsafe URLs', () => {
  for (const u of ['http://jobs.example','https://a:b@jobs.example','https://jobs.example/?token=x','https://jobs.example/#access_token=x','https://jobs.example/?contact=one%40jobs.example','javascript:void(0)'])
    assert.throws(() => cleanURL(u));
});
test('unknown or incomplete archives are blocked', () => {
  const a = copy(previous[0]);
  delete a.vacancy_details.no_attachment_reason;
  assert.throws(() => validateApplication(a));
  a.vacancy_details.cv_sent_archive = {ref:'file-1',filename:'cv.pdf', private_verified:false};
  assert.throws(() => validateApplication(a));
  a.vacancy_details.cv_sent_archive.private_verified = true;
  validateApplication(a);
});
const at = '2026-06-02T14:00:00Z';
const event = {status:'submitted',at,submitted_on:'2026-06-02T12:00:55Z',evidence:'receipt-1'};
test('an uncertain click is never retried', () => {
  const a = previous[0];
  for (const status of ['reserved','interview','withdrawn']) assert.throws(() => transition(a,{...event,status}));
  assert.throws(() => transition(a,{...event,evidence:''}));
  assert.throws(() => transition(a,{...event,submitted_on:null}));
  assert.throws(() => transition(transition(a,{...event,status:'not_submitted'}),{...event,status:'reserved'}));
  assert.equal(transition(a,event).receipt,'receipt-1');
});
test('follow-ups separate receipts, uncertainty, due dates and terminal states', () => {
  const sent = transition(previous[0],{...event,follow_up_at:at});
  const rejected = transition(sent,{status:'rejected',at,evidence:'message-2'});
  assert.equal(rejected.history.length,2);
  assert.equal(rejected.receipt,'receipt-1');
  const summary = digest([sent, {...previous[0], job_id:'M-99'}, {...rejected,job_id:'M-12'}], at);
  assert.equal(summary.total,3);
  assert.deepEqual(summary.due,[keyOf(sent)]);
  assert.equal(summary.verify.length,1);
  assert.throws(() => transition(rejected,event));
});
const schedule = {
  agent:'A', updated_at:at, timezone:'America/Lima',
  routines:[{ name:'early',days:[1],local_time:'00:05',from:'2026-06-01',through:'2026-06-01',type:'portal',status:'active' }]
};
test('IANA zone, buffer spanning midnight, weekdays and end dates', () => {
  assert(busyAt(schedule,'2026-06-01T04:55:00Z',10));
  assert(!busyAt(schedule,'2026-06-01T04:54:00Z',10));
  assert(!busyAt(schedule,'2026-06-08T05:05:00Z',10));
  const mail = copy(schedule);
  mail.routines[0].type = 'email';
  assert(!busyAt(mail,'2026-06-01T05:05:00Z',10));
});
test('invalid local times and UTC dates fail closed', () => {
  assert(!utc('2026-02-29T12:00:00Z'));
  assert(utc('2026-02-28T12:00:00.222Z'));
  const bad = copy(schedule);
  bad.routines[0].local_time = '24:00';
  assert.throws(() => busyAt(bad,at,30));
});
