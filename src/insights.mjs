import { ensure, utc } from './core.mjs';
import { skillKey } from './journal.mjs';

export function validRange(from,to) {
  const valid=d=>!d || (/^\d{4}-\d\d-\d\d$/.test(d) && utc(d+'T00:00:00Z'));
  return valid(from) && valid(to) && (!from || !to || from<=to);
}

function ranking(groups) {
  return [...groups.values()].map(({name,examples})=>({name,count:examples.length,examples}))
    .sort((a,b)=>b.count-a.count || a.name.localeCompare(b.name,'en'));
}
function add(groups,key,name,example) {
  if(!groups.has(key))groups.set(key,{name,examples:[]});
  groups.get(key).examples.push(example);
}

// The CLI and browser share this read-only calculation. Select a decision inside
// the interval before filtering by agent. Never parse the wording of a reason.
export function insights({stream,timezone,invalid,applications=[]},{from='',to='',agent=''}={}) {
  ensure(validRange(from,to),'Use an inclusive YYYY-MM-DD interval');
  const calendar=new Intl.DateTimeFormat('sv-SE',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'});
  // Even an undated historical application must keep the same job out of the radar.
  const latest=new Map(), applied=new Set(applications.filter(a=>!a.timeline.length).map(a=>a.key));
  for(const e of stream) {
    if(e.kind==='event' || ['duplicate','found'].includes(e.status))continue;
    const day=e.at.length===10?e.at:calendar.format(new Date(e.at));
    if(to && day>to)continue;
    if(e.kind==='application') { applied.add(e.key); continue; }
    if(from && day<from)continue;
    const last=latest.get(e.key);
    if(!last || Date.parse(last.at)<=Date.parse(e.at))latest.set(e.key,e);
  }
  const skills=new Map(), filters={excluded:new Map(),unreported:new Map(),pending:new Map()};
  const nearMatches=[], unclassified=[];
  let classified=0, unidentified=0;
  for(const e of latest.values()) {
    if(applied.has(e.key) || (agent && agent!==e.agent) || !['review','skip'].includes(e.status))continue;
    if(!e.identified) { unidentified++; continue; }
    const {key,company,role,url,run,id,at,agent:owner,text:reason}=e;
    const example={key,company,role,url,run,id,at,agent:owner,reason};
    if(!e.filters?.length) { unclassified.push(example); continue; }
    classified++;
    for(const {criterion,outcome,proof} of e.filters)
      add(filters[outcome],criterion,criterion,{...example,proof});
    if(e.near_match && e.status==='skip') {
      nearMatches.push({...example,...e.near_match});
      for(const {name,proof} of e.near_match.missing_required)
        add(skills,skillKey(name),name.trim(),{...example,proof});
    }
  }
  return {timezone,from,to,classified,unclassified,unidentified,invalid,nearMatches,radar:ranking(skills),
    excluded:ranking(filters.excluded),unreported:ranking(filters.unreported),pending:ranking(filters.pending)};
}
