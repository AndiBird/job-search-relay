// Optional observations. Neither the journal nor the dashboard can authorize a submission.
import { cleanURL, ensure, filled, keyOf, record, utc, validID } from './core.mjs';

export const decisions = ['found','shortlist','skip','review','risk','duplicate','hold'];
const stages = ['starting','searching','evaluating','preparing','waiting','submitting','following','closing','finished','failed'];
const runStates = ['running','waiting','finished','failed'];
const fields = ['schema_version','run_id','agent_id'];
const safeID = x => filled(x) && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,95}$/.test(x);
export function text(s,n=300) {
  return filled(s) && s.length<=n && !/[\u0000-\u001f]|@|https?:|gh[pousr]_|github_pat_|bearer\s/i.test(s);
}

// A separate, optional file keeps the original strict v1.1 readers working.
// Its IDs reference the immutable vacancy observations in the same run.
export const skillKey=name=>name.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
function assessment(row,job,historical) {
  only(row,historical?['id','filters']:['id','filters','near_match','aliases','additional_job_ids']);
  ensure(job && ['skip','review'].includes(job.decision),'Missing skip or review');
  if(!job.url) keyOf(job);
  if(row.aliases!==undefined) ensure(Array.isArray(row.aliases) && row.aliases.length<=20 &&
    row.aliases.every(url=>cleanURL(url)===url && url.length<=1024),'Invalid assessment aliases');
  if(row.additional_job_ids!==undefined) {
    ensure(Array.isArray(row.additional_job_ids) && row.additional_job_ids.length<=20,'Invalid alternative IDs');
    for(const job_id of row.additional_job_ids) {
      ensure(job.ats && text(job_id,100),'Missing ATS or alternative ID');
      keyOf({...job,job_id});
    }
  }
  ensure(Array.isArray(row.filters) && row.filters.length>0 && row.filters.length<=30,'Missing filters');
  const seen=new Set();
  let excluded=false;
  for(const filter of row.filters) {
    only(filter,historical?['criterion','outcome']:['criterion','outcome','proof']);
    const {criterion,outcome,proof}=filter;
    ensure(validID(criterion) && criterion.length<=60 && !seen.has(criterion) &&
      ['excluded','unreported','pending'].includes(outcome) &&
      (historical?text(job.reason,500):text(proof)),'Invalid filter evidence');
    seen.add(criterion);
    if(outcome==='excluded')excluded=true;
  }
  ensure(excluded===(job.decision==='skip'),'Filter outcome contradicts decision');
  if(row.near_match===undefined)return;
  ensure(job.url && excluded && seen.size===1 && seen.has('skills'),'Near match requires a link and a skills-only exclusion');
  const near=row.near_match;
  only(near,['met','missing_required','optional']);
  const skills=new Set();
  function add(name) {
    ensure(text(name,100) && !skills.has(skillKey(name)),'Missing, repeated or contradictory skill');
    skills.add(skillKey(name));
  }
  for(const list of [near.met,near.missing_required]) {
    ensure(Array.isArray(list) && list.length>0 && list.length<=25,'Missing skill evidence');
    for(const skill of list) {
      only(skill,['name','proof']);
      add(skill.name);
      ensure(text(skill.proof),'Missing skill proof');
    }
  }
  if(near.optional!==undefined) {
    ensure(Array.isArray(near.optional) && near.optional.length<=25,'Invalid optional skills');
    near.optional.forEach(add);
  }
}
export function validateAssessments(doc,vacancies) {
  header(doc);
  only(doc,[...fields,'items','origin']);
  ensure(doc.origin===undefined || doc.origin==='recorded_reason','Invalid assessment origin');
  ensure(vacancies?.run_id===doc.run_id && vacancies.agent_id===doc.agent_id &&
    Array.isArray(doc.items),'Foreign assessment');
  const jobs=new Map(vacancies.items.map(j=>[j.id,j]));
  for(const row of doc.items) {
    assessment(row,jobs.get(row?.id),doc.origin==='recorded_reason');
    jobs.delete(row.id);
  }
  return doc;
}
function only(x,keys) {
  ensure(record(x) && Object.keys(x).every(k=>keys.includes(k)), 'Unexpected journal fields');
}
function header(x) {
  ensure(x?.schema_version===1 && safeID(x.run_id) && validID(x.agent_id),'Invalid journal identity');
}
export function validateRun(x) {
  header(x);
  only(x,[...fields,'kind','started_at','updated_at','status','stage']);
  ensure(['portal','email'].includes(x.kind) && runStates.includes(x.status) && stages.includes(x.stage)
    && utc(x.started_at) && utc(x.updated_at) && Date.parse(x.updated_at)>=Date.parse(x.started_at),'Invalid run');
  ensure((x.status==='running' && !['failed','finished','waiting'].includes(x.stage)) || x.status===x.stage,
    'Inconsistent stage');
  return x;
}
function detail(d) {
  only(d,['modality','work_schedule','seniority','contract_type','company_summary','role_summary',
    'fit_notes','salary_posted','key_requirements']);
  for(const [key,v] of Object.entries(d)) {
    if(v==null)continue;
    if(key==='key_requirements') ensure(Array.isArray(v) && v.length<=25 && v.every(x=>text(x,160)),'Invalid requirements');
    else if(key==='salary_posted' && record(v)) {
      only(v,['currency','period','basis','min','max','proof']);
      ensure(Number.isFinite(v.min) && Number.isFinite(v.max) && v.min>=0 && v.max>=v.min &&
        [v.currency,v.period,v.basis].every(x=>text(x,32)) && (v.proof==null||text(v.proof)),'Invalid salary');
    } else ensure(text(v,600),'Invalid detail');
  }
}
function item(x,kind) {
  ensure(safeID(x.id) && utc(x.at), 'Invalid observation identity');
  if(kind==='activity') {
    only(x,['id','at','stage','text','vacancy_id']);
    ensure(stages.includes(x.stage) && text(x.text) && (x.vacancy_id==null||safeID(x.vacancy_id)), 'Invalid event');
  } else {
    only(x,['id','at','company','role','location','ats','job_id','url','source','decision','reason','vacancy_details']);
    ensure(text(x.company,140) && text(x.role,180) && decisions.includes(x.decision) && text(x.reason,500),'Missing decision evidence');
    for (const key of ['location','ats','job_id','source']) ensure(x[key]==null || text(x[key],180),'Invalid vacancy field');
    ensure(!!x.ats===!!x.job_id,'Use a complete official identity or leave both unknown');
    if(x.url!=null)ensure(cleanURL(x.url)===x.url && x.url.length<=1024,'Use clean public URLs');
    if(x.vacancy_details)detail(x.vacancy_details);
  }
}
export function validateJournal(kind,x) {
  ensure(['runs','activity','vacancies'].includes(kind),'Invalid journal kind');
  if(kind==='runs')return validateRun(x);
  header(x);
  const key=kind==='activity'?'events':'items';
  only(x,[...fields,key]);
  ensure(Array.isArray(x[key]),'Expected a journal array');
  const used=new Set();
  for (const row of x[key]) {
    item(row,kind);
    ensure(!used.has(row.id),'Repeated event ID');
    used.add(row.id);
  }
  return x;
}

// Used by integrations with conditional storage. Existing observations are immutable.
export function progressFiles({run, events=[], items=[], assessments=[]},previous={}) {
  validateRun(run);
  ensure([events,items,assessments].every(Array.isArray),'Expected journal rows');
  const header={schema_version:1,run_id:run.run_id,agent_id:run.agent_id};
  const old=previous.runs;
  if(old){
    validateRun(old);
    ensure(old.agent_id===run.agent_id && old.run_id===run.run_id && old.started_at===run.started_at &&
      old.kind===run.kind && !['finished','failed'].includes(old.status) &&
      Date.parse(old.updated_at)<=Date.parse(run.updated_at),'Stale, closed or foreign run');
  }
  const files = { ['runs/'+run.run_id+'.json']: run };
  ensure(run.kind==='portal' || (!items.length && !assessments.length),'No vacancy reports from email');
  for(const [kind,key,rows] of [['activity','events',events],['vacancies','items',items]]) {
    const prior=previous[kind];
    if(prior) {
      validateJournal(kind,prior);
      ensure(prior.agent_id===run.agent_id && prior.run_id===run.run_id,'Foreign journal');
    }
    for (const row of rows) ensure(Date.parse(row.at)>=Date.parse(run.started_at) &&
       Date.parse(row.at)<=Date.parse(run.updated_at),'Observation outside run');
    const doc={...header,[key]:[...(prior?.[key]??[]),...rows]};
    validateJournal(kind,doc);
    if(rows.length || !prior)files[kind+'/'+run.run_id+'.json']=doc;
  }
  if(assessments.length) {
    const prior=previous.assessments;
    ensure(!prior?.origin,'Historical annotations are read-only');
    if(prior)validateAssessments(prior,previous.vacancies);
    const doc={...header,items:[...(prior?.items??[]),...assessments]};
    const vacancies=files['vacancies/'+run.run_id+'.json']??previous.vacancies;
    files['assessments/'+run.run_id+'.json']=validateAssessments(doc,vacancies);
  }
  for(const doc of Object.values(files))ensure(Buffer.byteLength(JSON.stringify(doc,null,2))<256*1024,'Journal batch too large');
  return files;
}

// Older direct writers sometimes included a trailing slash on a listing path.
// Accept only that variation in memory. Keep strict canonical URLs on writes.
function readVacancies(doc) {
  return {...doc,items:doc.items.map(job=>{
    if(!job.url || !job.url.endsWith('/'))return job;
    const url=cleanURL(job.url);
    return url===job.url.replace(/\/+$/,'')?{...job,url}:job;
  })};
}

// Isolate malformed optional files without losing the base vacancy history.
export async function readJournal(s,{decisionsOnly=false}={}) {
  const journal={runs:[],vacancies:[],activity:[],assessments:[],invalid:0};
  for (const path of s.files.keys()) {
    const match=/^(runs|activity|vacancies)\/([a-zA-Z0-9_-]+)\.json$/.exec(path);
    if (!match) continue;
    const [,kind,id]=match;
    if(decisionsOnly && kind!=='vacancies')continue;
    try {
      const data=await s.readFile(path);
      const doc=validateJournal(kind,kind==='vacancies'?readVacancies(data):data);
      ensure(doc.run_id===id,'Run identity');
      journal[kind].push(doc);
    } catch(e) {
      if (e.network) throw e;
      journal.invalid++;
    }
  }
  const vacancies=new Map(journal.vacancies.map(d=>[d.run_id,d]));
  for(const path of s.files.keys()) {
    const match=/^assessments\/([a-zA-Z0-9_-]+)\.json$/.exec(path);
    if(!match)continue;
    try {
      journal.assessments.push(validateAssessments(await s.readFile(path),vacancies.get(match[1])));
    } catch(e) {
      if(e.network) throw e;
      journal.invalid++;
      journal.incompleteAssessments=true;
    }
  }
  return journal;
}
