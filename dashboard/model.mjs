import { cleanURL, keyOf, statuses, utc } from '../src/core.mjs';

const validDate = x => utc(x) || (typeof x==='string' && /^\d{4}-\d\d-\d\d$/.test(x) && utc(x+'T00:00:00Z'));
const stamp = s=>Date.parse(s)||0;
const recent=(a,b)=>stamp(b.at)-stamp(a.at);
const str=(s,n=180)=>typeof s==='string'?s.replace(/[\u0000-\u001f]/g,' ').slice(0,n):'';
const safeUrl=v=>{try{return cleanURL(v);}catch{return '';}};
const dayKey=(fmt,date)=>date?.length===10?date:fmt.format(new Date(date)).slice(0,10);
const advanced=['submitted','under_review','interview','offer','rejected','withdrawn'];
const fiveMinutes=300000;

export function nextRoutine(schedule,now) {
  if(!schedule)return null;
  const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:schedule.timezone,year:'numeric',month:'2-digit',
    day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const local=t=>fmt.format(t).replace(' ','T');
  const today=Date.parse(local(now).slice(0,10)+'T00:00Z');
  let best=null;
  for(const r of schedule.routines.filter(x=>x.status==='active')) {
    const start=Math.max(today,Date.parse(r.from+'T00:00Z'));
    for(let d=0;d<=7;d++) {
      const day=new Date(start+d*86400000);
      const date=day.toISOString().slice(0,10);
      if((r.through&&date>r.through)||!r.days.includes(day.getUTCDay()||7))continue;
      const desired=date+'T'+r.local_time;
      const civil=Date.parse(desired+'Z');
      let instant=civil;
      for(let i=0;i<3;i++)instant+=civil-Date.parse(local(instant)+'Z');
      if(local(instant)!==desired || instant<=now || (best && instant>=stamp(best.at)))continue;
      best={at:new Date(instant).toISOString(),kind:r.type};
    }
  }
  return best;
}
function fields(d={},provider) {
  if(!d||typeof d!=='object')return {};
  const result={};
  for(const k of ['modality','work_schedule','contract_type','seniority','company_summary','role_summary','fit_notes','cv_used'])
    if(str(d[k]))result[k]=str(d[k],650);
  if(Array.isArray(d.key_requirements))result.key_requirements=d.key_requirements.slice(0,25).map(k=>str(k));
  const p=d.salary_posted;
  if(typeof p==='string')result.salary_posted=str(p);
  else if(p && Number.isFinite(p.min)&&Number.isFinite(p.max))
    result.salary_posted={min:p.min,max:p.max,currency:str(p.currency,8),period:str(p.period,15),basis:str(p.basis,20)};
  const file=d.cv_sent_archive;
  if(file?.private_verified===true) {
    result.archive=str(file.filename);
    // Only build links from an explicit Drive ID, never proxy files or signed URLs.
    const id=typeof file.ref==='string' && file.ref.startsWith('drive:')?file.ref.slice(6):provider==='drive'?file.ref:null;
    if(typeof id==='string' && /^[a-zA-Z0-9_-]{12,150}$/.test(id))
      result.archiveURL='https://drive.google.com/file/d/'+id+'/view';
  }
  return result;
}

function identity(j) {
  try{return keyOf(j);}catch{return safeUrl(j.url)||null;}
}
function posting(j,provider) {
  return {company:str(j.company),role:str(j.role),location:str(j.location),url:safeUrl(j.url),
    job_id:str(j.job_id),ats:str(j.ats),details:fields(j.vacancy_details,provider)};
}
function track(a) {
  const h=Array.isArray(a.history)?a.history:[];
  const events=h.filter(x=>statuses.includes(x.to)&&utc(x.at)).map(x=>({status:x.to,at:x.at}));
  if(utc(a.reserved_at))events.push({status:'reserved',at:a.reserved_at});
  if(validDate(a.submitted_on)&&!events.some(e=>e.status==='submitted'))events.push({status:'submitted',at:a.submitted_on});
  if(validDate(a.updated_at)&&!events.some(e=>e.status===a.status))events.push({status:a.status,at:a.updated_at});
  return events.sort(recent);
}
function metrics(vacancies,apps,day,today) {
  const sameDay=t=>t && day(t)===today;
  const pair=(rows,when)=>({total:rows.length,today:rows.filter(x=>sameDay(when(x))).length});
  const confirmed=apps.filter(a=>a.confirmed);
  const reached=status=>confirmed.filter(a=>a.status===status||a.timeline.some(e=>e.status===status));
  const first=(a,status)=>a.timeline.filter(e=>e.status===status).at(-1)?.at;
  const interviews=reached('interview');
  return {
    found:pair(vacancies,v=>v.first),skip:pair(vacancies.filter(v=>v.status==='skip'),v=>v.at),
    review:pair(vacancies.filter(v=>['review','hold','found'].includes(v.status)),v=>v.at),
    submitted:pair(confirmed,a=>a.submitted_on), interview:pair(interviews,a=>first(a,'interview')),
    offer:pair(reached('offer'),a=>first(a,'offer')),
    conversion:confirmed.length?Math.round(1000*interviews.length/confirmed.length)/10:null
  };
}

// Build an explicit projection. Never return the store, criteria, permission text, raw messages or credentials.
export function project(s,now=Date.now()) {
  const tz=s.criteria.timezone;
  const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'});
  const day=t=>dayKey(fmt,t), today=fmt.format(now);
  const journal=s.journal??{runs:[],vacancies:[],activity:[],invalid:0};
  const byAgent=new Map(s.registry.agents.map(a=>[a.id,a.owner_agent]));
  const known=journal.runs.filter(r=>byAgent.has(r.agent_id));
  const runs=known.map(r=>({...r,agent:byAgent.get(r.agent_id)||r.agent_id,at:r.updated_at,
    elapsed:Math.max(0,Math.round((stamp(r.updated_at)-stamp(r.started_at))/1000))})).sort(recent);
  const byRun=new Map(runs.map(x=>[x.run_id,x]));
  const stream=[], findings=[], aliases=new Map(), records=new Map();
  let invalid=journal.invalid+journal.runs.length-known.length;
  const matches=d=>byRun.get(d.run_id)?.agent_id===d.agent_id;
  for(const d of journal.activity) {
    if(!matches(d)){invalid++;continue;}
    for(const e of d.events)stream.push({at:e.at,agent:byRun.get(d.run_id).agent,kind:'event',status:e.stage,text:e.text,run:d.run_id});
  }
  for(const d of journal.vacancies) {
    if(!matches(d)){invalid++;continue;}
    for(const j of d.items)findings.push({...j,run:d.run_id,agent:byRun.get(d.run_id).agent});
  }
  function sameKey(j, fallback) {
    const id=identity(j), url=safeUrl(j.url);
    const key=(id&&aliases.get(id)) || (url&&aliases.get(url)) || id || fallback;
    if(id)aliases.set(id,key);
    if(url)aliases.set(url,key);
    for(const link of j.aliases??[])if(safeUrl(link))aliases.set(safeUrl(link),key);
    for(const job_id of j.additional_job_ids??[]) {
      const alt=identity({...j,job_id});
      if(alt)aliases.set(alt,key);
    }
    return key;
  }
  // Prefer the current ledger if an old file also exists in reconciliation.
  const appMap=new Map();
  // Index old aliases before giving canonical content priority to the current applications.
  for(const old of s.legacy??[])sameKey(old);
  for(const [list,legacy] of [[s.entries,false],[s.legacy??[],true]])for(const a of list) {
    if(!statuses.includes(a.status)){invalid++;continue;}
    const key=sameKey(a);
    if(!key || appMap.has(key))continue;
    const app={key,...posting(a,s.archiveProvider),legacy,agent:str(a.owner_agent),status:a.status,at:a.updated_at,
      submitted_on:validDate(a.submitted_on)?a.submitted_on:null,follow_up_at:utc(a.follow_up_at)?a.follow_up_at:null,
      timeline:track(a),confirmed:advanced.includes(a.status)&&validDate(a.submitted_on)};
    appMap.set(key,app);
    for(const e of app.timeline)stream.push({at:e.at,status:e.status,key,kind:'application',agent:app.agent,
      company:app.company,role:app.role});
  }
  for(const j of findings.sort((a,b)=>stamp(a.at)-stamp(b.at))) {
    const key=sameKey(j,j.run+'/'+j.id);
    const seen=records.get(key);
    const row={key,...posting(j),at:j.at,first:seen?.first??j.at,agent:j.agent,status:j.decision,
      source:str(j.source),run:j.run,reason:j.reason};
    if(!seen || row.status!=='duplicate')records.set(key,seen?{...seen,...row,source:row.source||seen.source,
      url:row.url||seen.url,details:{...seen.details,...row.details}}:row);
    stream.push({kind:'decision',at:j.at,key,run:j.run,agent:j.agent,company:j.company,role:j.role,status:j.decision,text:j.reason});
  }
  for (const [key,app] of appMap) {
    const v=records.get(key);
    records.set(key,{...v,...app,source:v?.source??app.ats,first:v?.first??app.submitted_on??app.at,
      details:{...v?.details,...app.details}});
  }
  const vacancies=[...records.values()].sort(recent), applications=[...appMap.values()].sort(recent);
  stream.sort(recent);
  const agents=s.registry.agents.map(a=>{
    const owns=s.lock.status==='active'&&a.owner_agent===s.lock.owner_agent;
    const latest=runs.find(r=>r.agent_id===a.id && (owns?r.run_id===s.lock.run_id:r.kind==='email'));
    const live=latest&&['running','waiting'].includes(latest.status);
    const last=live?latest.updated_at:owns?s.lock.updated_at:null;
    let state=owns?'locked':'idle';
    if (live) state=latest.stage;
    if (last&&now-stamp(last)>fiveMinutes)state='stale';
    if (a.status!=='active')state=a.status;
    if (a.status==='active'&&latest?.status==='failed'&&!owns&&now-stamp(latest.updated_at)<=fiveMinutes)state='failed';
    const own=stream.find(e=>e.agent===a.owner_agent && (!live||(e.run===latest.run_id&&e.kind==='event')));
    const lastRun=runs.find(r=>r.agent_id===a.id);
    return {name:str(a.owner_agent),state,last:last||[own?.at,lastRun?.updated_at].filter(Boolean).sort((a,b)=>stamp(b)-stamp(a))[0]||null,owns,task:live?own?.text:null,
      next:a.status==='active'?nextRoutine(s.schedules[a.id],now):null,
      metrics:metrics(vacancies.filter(x=>x.agent===a.owner_agent),applications.filter(x=>x.agent===a.owner_agent),day,today)};
  });
  return {timezone:tz,paused:s.criteria.status!=='active',agents,runs,applications,vacancies,stream,invalid,
    totals:metrics(vacancies,applications,day,today),busy:s.lock.status==='active'||agents.some(a=>a.task||a.state==='following')};
}
