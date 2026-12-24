import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {previous} from '../examples/demo.mjs';
import {checkUpdate,transition} from '../src/coordination.mjs';
import {confirmedAdvance,preparationContext} from '../src/preparation.mjs';

const at='2026-06-03T08:00:00Z';
const bytes=Buffer.from('Fictional approved example: SQL inventory report');
const archive={ref:'private-example-1',filename:'sent.pdf',private_verified:true,sha256:createHash('sha256').update(bytes).digest('hex')};
const reserved=structuredClone(previous[0]);
reserved.vacancy_details.cv_sent_archive=archive;
delete reserved.vacancy_details.no_attachment_reason;
const sent=transition(reserved,{at,submitted_on:at,status:'submitted',evidence:'receipt-1'});
const review=transition(sent,{at,status:'under_review',evidence:'review-1'});
const advance={kind:'next_stage',verified:true,source:'portal',summary:'SQL assessment with an inventory case.'};
const step={at,status:'under_review',evidence:'stage-1',advance};
const passed=transition(review,step);
const read=async ref=>({ref,private_verified:true,bytes});

test('unconfirmed steps never read the résumé, even with an interview status or old advancement',async()=>{
  const unverified=transition(review,{at,status:'interview',evidence:'legacy-note'});
  const closed=transition(passed,{at,status:'rejected',evidence:'closed'});
  for(const entry of [reserved,sent,review,unverified,closed,{...passed,receipt:null},
    {...passed,history:[{...passed.history.at(-1),advance:{...advance,verified:false}}]}])
    assert.equal(await preparationContext(entry,()=>assert.fail('Unexpected archive access')),null);
  for(const change of [{verified:false},{kind:'receipt'},{source:'ad'},{summary:''},{summary:'contact@jobs.example'},
    {url:'https://jobs.example/meeting'}])assert.throws(()=>transition(review,{...step,advance:{...advance,...change}}));
  assert.throws(()=>transition(sent,{...step,evidence:sent.receipt}));
  assert.throws(()=>transition(review,{...step,status:'interview'}));
  assert.throws(()=>transition(passed,step));
  assert.throws(()=>transition(passed,{...step,advance:undefined}));
});

test('verified round, remote and in-person invitations use the original materials and preserve the trail',async()=>{
  checkUpdate(review,passed);
  assert.equal(confirmedAdvance(passed).kind,'next_stage');
  assert.deepEqual(passed.history.slice(0,-1),review.history);
  assert.equal(passed.receipt,sent.receipt);
  assert.equal(passed.vacancy_details.cv_sent_archive.ref,archive.ref);
  for (const kind of ['virtual_interview','onsite_interview','interview']) {
    const invited=transition(passed,{...step,status:'interview',advance:{...advance,kind,source:'email'},evidence:'stage-2'});
    checkUpdate(passed,invited);
    assert.throws(()=>checkUpdate(passed,{...invited,history:invited.history.slice(-1)}));
    const result=await preparationContext(invited,ref=>{assert.equal(ref,archive.ref);return read(ref);});
    assert.equal(result.stage,kind);
    assert.equal(result.description,sent.vacancy_details.role_summary);
    assert.equal(result.process,advance.summary);
    assert.equal(result.resume,bytes);
  }
});

test('no fallback to the base résumé or to a different, unverified or modified file',async()=>{
  const missing=d=>({...passed,vacancy_details:{...passed.vacancy_details,...d}});
  for(const entry of [missing({role_summary:null}),missing({cv_sent_archive:null}),
    missing({cv_sent_archive:{...archive,private_verified:false}})])
    await assert.rejects(preparationContext(entry,()=>assert.fail('Missing context')),/original description|Exact private/);
  for(const change of [{ref:'base'},{bytes:Buffer.from('replacement')},{private_verified:false},{bytes:null}])
    await assert.rejects(preparationContext(passed,async ref=>({...await read(ref),...change})),/archived/);
});
