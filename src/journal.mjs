// Optional observations. Neither the journal nor the dashboard can authorize a submission.
import { cleanURL, ensure, filled, record, utc, validID } from './core.mjs';

export const decisions = ['found','shortlist','skip','review','risk','duplicate','hold'];
const stages = ['starting','searching','evaluating','preparing','waiting','submitting','following','closing','finished','failed'];
const runStates = ['running','waiting','finished','failed'];
const fields = ['schema_version','run_id','agent_id'];
const safeID = x => filled(x) && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,95}$/.test(x);
function text(s,n=300) {
  return filled(s) && s.length<=n && !/[\u0000-\u001f]|@|https?:|gh[pousr]_|github_pat_|bearer\s/i.test(s);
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
export function progressFiles({run, events=[], items=[]},previous={}) {
  validateRun(run);
  const header={schema_version:1,run_id:run.run_id,agent_id:run.agent_id};
  const old=previous.runs;
  if(old){
    validateRun(old);
    ensure(old.agent_id===run.agent_id && old.run_id===run.run_id && old.started_at===run.started_at &&
      old.kind===run.kind && !['finished','failed'].includes(old.status) &&
      Date.parse(old.updated_at)<=Date.parse(run.updated_at),'Stale, closed or foreign run');
  }
  const files = { ['runs/'+run.run_id+'.json']: run };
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
  for(const doc of Object.values(files))ensure(Buffer.byteLength(JSON.stringify(doc,null,2))<256*1024,'Journal batch too large');
  return files;
}
