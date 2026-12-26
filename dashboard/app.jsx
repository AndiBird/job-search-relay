import React,{createContext,useContext,useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';

import {detectLanguage} from '../src/language.mjs';
import {locales} from './i18n.mjs';
import {displayData} from './demo-language.mjs';
import {Insights,Skills} from './insights.jsx';
import {emptyKey,searchNotice} from './view.mjs';
import {version} from '../package.json';

const Language=createContext(locales.en);
// With tab storage disabled, keep the current session in memory only.
function getSession(name){
  try{return sessionStorage.getItem(name);}catch{return null;}
}
function saveSession(name,value){
  try{sessionStorage.setItem(name,value);}catch{}
}
function initialLanguage(){
  const saved=getSession('relay-language');
  return saved==='es'||saved==='en'?saved:detectLanguage(navigator.languages,navigator.language);
}
function Dashboard(){
  const [lang,setLang]=useState(initialLanguage);
  useEffect(()=>{
    document.documentElement.lang=lang;
    document.title=locales[lang].t.title+' · Job Search Relay';
  },[lang]);
  function choose(code){
    saveSession('relay-language',code);
    setLang(code);
  }
  return <Language.Provider value={locales[lang]}><Main choose={choose}/></Language.Provider>;
}
function Pico(){
  return <picture className="pico">
    <source media="(prefers-reduced-motion: reduce)" srcSet="/pico-still.webp"/>
    <img width="80" height="80" alt="Pico" src="/pico.webp"/>
  </picture>;
}

const counts=['found','skip','review','submitted','interview','offer'];
const palette=s=>['rejected','skip','risk','uncertain','failed','stale'].includes(s)?'coral':
  ['offer','shortlist','submitted','interview','finished'].includes(s)?'green':
  ['review','reserved','waiting','hold','found'].includes(s)?'gold':
  ['duplicate','idle','inactive','withdrawn','not_submitted'].includes(s)?'gray':'blue';
function Badge({status}){const {label}=useContext(Language);return <span className={'pill '+palette(status)}>{label(status)}</span>;}
function Mark(){return <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
  <rect width="36" height="36" rx="11" fill="#103f38"/>
  <path d="M7 24h6c8 0 5-13 13-13h3M23 5l6 6-6 6" stroke="#aff4ca" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
  <circle cx="9" cy="24" r="4" fill="white"/>
</svg>;}
function Bot({n}){
  return <svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true">
    <rect width="48" height="48" rx="15" fill={n%2?'#e6e3ff':'#bcf5d9'}/>
    <g stroke={n%2?'#4a458e':'#116044'} strokeWidth="2.2" fill="none" strokeLinecap="round">
    <path d="M24 12v4M11 24v4m26-4v4"/><circle cx="24" cy="11" r="1.5"/>
    <rect x="14" y="16" width="20" height="18" rx={n%2?5:8}/><path d="M20 23v3m8-3v3"/></g>
  </svg>;
}

const key=location.hash.slice(1)||getSession('relay');
if(location.hash){history.replaceState({},'','/');saveSession('relay',key);}
function useStream(){
  const [view,set]=useState({});
  useEffect(()=>{
    let active=true,retry,controller;
    async function connect(){
      if(!key)return set({error:'auth'});
      try{
        controller=new AbortController();
        const res=await fetch('/events',{headers:{Authorization:'Bearer '+key},signal:controller.signal});
        if(res.status===401)return set({error:'auth'});
        if(!res.ok)throw Error();
        const reader=res.body.pipeThrough(new TextDecoderStream()).getReader();
        let buf='';
        for(;;){
          const {done,value}=await reader.read();
          if(done)break;
          buf+=value;
          while(buf.includes('\n\n')){
            const i=buf.indexOf('\n\n'),line=buf.slice(0,i);buf=buf.slice(i+2);
            if(!line.startsWith('data: '))continue;
            const update=JSON.parse(line.slice(6));
            set(old=>update.error==='unavailable'?{...old,...update}:update);
          }
        }
      }catch{}
      if(active){set(old=>({...old,error:'offline'}));retry=setTimeout(connect,4000);}
    }
    connect();
    return ()=>{active=false;clearTimeout(retry);controller?.abort();};
  },[]);
  return view;
}
function Agent({a,i,tz}){
  const {t,time}=useContext(Language);
  return <article className="agent">
    <div className="flex"><Bot n={i}/><strong>{a.name}</strong><Badge status={a.state}/></div>
    <p>{a.state==='stale'?t.staleHint:a.task||
      (a.owns?t.owns:a.state==='following'?t.checking:t.idleHint)}</p>
    {a.last&&<small>{t.last} · {time(a.last,tz)}</small>}
    <small>{a.next?t.next+' · '+time(a.next.at,tz)+' · '+(a.next.kind==='email'?t.email:t.portal):t.unscheduled}</small>
  </article>;
}
function Feed({data,tz,select,ledger}){
  const {t,time}=useContext(Language);
  const [limit,more]=useState(12);
  return <section className="box"><h2>{t.recent}</h2>
    {!data.length&&<Empty data={ledger} count={data.length}/>}
    {data.slice(0,limit).map((e,i)=>{
      const Tag=e.key?'button':'div';
      return <Tag className="event" key={[e.at,e.agent,e.status,e.key,i].join('-')} onClick={e.key?()=>select(e.key):undefined}>
        <i className={'dot '+palette(e.status)}/>
        <div><div className="flex"><b>{e.agent}</b><Badge status={e.status}/></div>
        {e.company&&<strong>{e.role} · {e.company}</strong>}
        {e.text&&<p>{e.text}</p>}</div>
        <small>{time(e.at,tz)}</small>
      </Tag>;
    })}
    {limit<data.length&&<button className="link" onClick={()=>more(limit+20)}>{t.more}</button>}
  </section>;
}
const Empty=({data,count=0})=>{
  const key=emptyKey(data,count);
  return key?<p className="empty">{useContext(Language).t[key]}</p>:null;
};
function Records({rows,select,tz,apps,ledger}){
  const {t,label,time}=useContext(Language);
  const [term,search]=useState(''),[status,filter]=useState('');
  const normalized=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const filtered=rows.filter(v=>(!status||v.status===status)&&normalized([v.role,v.company,v.agent,v.reason,v.location,v.source,v.job_id,
    v.near_match?.missing_required.map(s=>s.name).join(' '),v.near_match?.met.map(s=>s.name).join(' ')].join(' ')).includes(normalized(term.trim())));
  return <section className="box">
    <div className="filters"><h2>{apps?t.tabs[2]:t.tabs[1]} <span>{filtered.length}</span></h2>
    <input type="search" aria-label={t.search} placeholder={t.placeholder} value={term} onChange={e=>search(e.target.value)}/>
    <select aria-label={t.status} onChange={e=>filter(e.target.value)} value={status}>
      <option value="">{t.allStatuses}</option>{[...new Set([...rows.map(v=>v.status),status])].filter(Boolean).map(k=><option key={k} value={k}>{label(k)}</option>)}
    </select></div>
    {filtered.map(v=><button key={v.key} className="row" onClick={()=>select(v.key)}>
       <div><b>{v.role}</b><small>{[v.company,v.location].filter(Boolean).join(' · ')}</small></div>
       <div><Badge status={v.status}/>{v.reason&&!apps&&<p>{v.reason}</p>}
       {v.near_match&&<small>{t.near} · {v.near_match.missing_required.map(s=>s.name).join(', ')}</small>}
       {v.advance&&<small>{t.confirmed} · {label(v.advance)}</small>}
       {v.follow_up_at&&<small>{t.followUp} · {time(v.follow_up_at,tz,'year')}</small>}</div>
       <div><strong>{v.agent}</strong><small>{time(v.at,tz,'year')}{v.legacy?' · '+t.legacy:''}</small></div><span>›</span>
    </button>)}
    {!filtered.length&&<Empty data={ledger} count={filtered.length}/>}
  </section>;
}
function Detail({v,close,tz,history}){
  const {t,label,time,pay}=useContext(Language);
  const ref=useRef(null);
  useEffect(()=>{ref.current.showModal();},[]);
  const d=v.details;
  const fields=[[t.pay,pay(d.salary_posted)],[t.modality,d.modality],[t.schedule,d.work_schedule],[t.contract,d.contract_type],
    [t.level,d.seniority],[t.requirements,d.key_requirements?.join(' · ')],[t.company,d.company_summary],[t.role,d.role_summary],
    [t.fit,d.fit_notes],[t.source,v.source],[t.ref,v.job_id],[t.resume,d.cv_used],[t.archive,d.archiveURL?
      <a href={d.archiveURL} target="_blank" rel="noopener noreferrer">{d.archive} ↗</a>:d.archive],
    [t.followUp,v.follow_up_at&&time(v.follow_up_at,tz,'year')]];
  return <dialog ref={ref} onClose={close} aria-label={t.detail}>
    <button className="close" aria-label={t.close} onClick={()=>ref.current.close()}>×</button>
    <Badge status={v.status}/><h2>{v.role}</h2><p>{[v.company,v.location,v.agent].filter(Boolean).join(' · ')}</p>
    {v.reason&&<div className={'reason '+palette(v.status)}><b>{v.status==='skip'?t.why:t.assessment}</b>{v.reason}</div>}
    {v.near_match&&<><h3>{t.near}</h3><Skills near={v.near_match} t={t}/></>}
    {v.advance&&<><h3>{t.confirmed} · {label(v.advance)}</h3><p>{t.prep}</p></>}
    {v.timeline?.length>0&&<><h3>{t.history}</h3>{v.timeline.map((e,i)=><div key={i} className="step">
      <Badge status={e.status}/><small>{time(e.at,tz,'year')}</small></div>)}</>}
    {v.legacy&&<small>{t.legacyHint}</small>}
    <dl>{fields.filter(([,value])=>value).map(([k,value])=><div key={k}><dt>{k}</dt><dd>{value}</dd></div>)}</dl>
    {v.url&&<a href={v.url} rel="noopener noreferrer" target="_blank">{t.open} ↗</a>}
    {history.length>1&&<><h3>{t.decisions}</h3>{history.map((e,i)=><p key={i}>{time(e.at,tz)} · {e.agent} · {label(e.status)}<br/>{e.text}</p>)}</>}
  </dialog>;
}
function Metrics({agents,rows,period,ledger}){
  const {t,rate}=useContext(Language);
  const {names}=t;
  const sources=new Map();
  for(const v of rows){
    const k=v.source||t.noSource;
    const r=sources.get(k)||[0,0,0];
    r[0]++;if(v.confirmed)r[1]++;
    if(v.timeline?.some(e=>e.status==='interview'))r[2]++;
    sources.set(k,r);
  }
  return <div className="stack"><section className="box"><h2>{t.byAgent}</h2>
    <div className="scroll"><table><thead><tr><th>{t.agent}</th>{names.map(n=><th key={n}>{n}</th>)}<th>{t.conversion}</th></tr></thead>
    <tbody>{agents.map(a=><tr key={a.name}><th>{a.name}</th>{counts.map(k=><td key={k}>{a.metrics[k][period]}</td>)}<td>{rate(a.metrics)}</td></tr>)}</tbody></table></div>
    <p>{t.formula}</p>
    </section><section className="box"><h2>{t.sources}</h2>
    <div className="scroll"><table><thead><tr><th>{t.source}</th><th>{t.tabs[1]}</th><th>{t.names[3]}</th><th>{t.names[4]}</th></tr></thead>
    <tbody>{[...sources].sort((a,b)=>b[1][0]-a[1][0]).map(([k,values])=><tr key={k}><th>{k}</th>{values.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody></table></div>
    {!sources.size&&<Empty data={ledger} count={sources.size}/>}</section></div>;
}
function Main({choose}){
  const locale=useContext(Language);
  const {t,lang,time}=locale;
  const {tabs,names}=t;
  const {data:raw,source,error,synced}=useStream();
  const data=useMemo(()=>displayData(raw,source,lang),[raw,source,lang]);
  const [tab,change]=useState(0),[who,filter]=useState(''),[selected,select]=useState(''),[period,setPeriod]=useState('total');
  const tz=data?.timezone, byAgent=x=>!who||x.agent===who;
  const agents=data?.agents.filter(a=>!who||a.name===who);
  const m=who?agents?.[0]?.metrics:data?.totals;
  const records=data?.vacancies.filter(byAgent), apps=data?.applications.filter(byAgent),runs=data?.runs.filter(byAgent);
  const selectedRow=records?.find(v=>v.key===selected);
  const alerts=apps?.filter(x=>['uncertain','reserved'].includes(x.status));
  return <><header><div className="wrap flex"><Mark/><strong>Job Search Relay</strong><small>v{version}</small>
    <div className="live">{source==='demo'&&<span className="demo">Demo</span>}
    <i className={error?'bad':''}/>{error?t.disconnected:data?t.connected:t.connecting}</div>
    <div className="switch languages" role="group" aria-label={t.language}>
      {['en','es'].map(code=><button key={code} lang={code} aria-pressed={code===lang} onClick={()=>choose(code)}>
        {code==='en'?'English':'Español'}
      </button>)}
    </div>
  </div></header>
  <main className="wrap">
    {error&&<p className="warning" role="alert">{t[error]} {data?t.previous:''}</p>}
    {data&&<>
    <div className="title"><div className="flex intro"><Pico/><div><h1>{t.title}</h1><small>{t[source]} · {time(synced,tz,'clock')} · {tz}</small></div></div>
    <div className="tools"><select aria-label={t.agent} value={who} onChange={e=>filter(e.target.value)}>
      <option value="">{t.allAgents}</option>{data.agents.map(a=><option key={a.name}>{a.name}</option>)}</select>
    <div className="switch">{[['today',t.today],['total',t.total]].map(([k,n])=><button aria-pressed={period===k} key={k} onClick={()=>setPeriod(k)}>{n}</button>)}</div></div></div>
    {searchNotice(data.criteriaStatus)==='draft'&&<p className="notice" role="status">{t.draft}</p>}
    {searchNotice(data.criteriaStatus)==='pause'&&<p className="warning">{t.pause}</p>}
    {data.invalid>0&&<p className="warning">{t.invalid} · {data.invalid}</p>}
    {alerts?.length>0&&<button className="warning" onClick={()=>change(2)}>{t.check} {t.view} ({alerts.length}) →</button>}
    {m&&<section className="stats" aria-label={t.stats}>{counts.map((id,i)=><div key={id}><span>{names[i]}</span><b>{m[id][period]}</b></div>)}</section>}
    <nav>{[0,1,2,5,3,4].map(i=><button key={i} aria-pressed={tab===i} onClick={()=>change(i)}>{tabs[i]}</button>)}</nav>
    {tab===5&&<Insights key={period} data={data} agent={who} period={period} locale={locale}/>}
    {tab===0&&<div className="overview"><section className="agents"><h2>{t.agents}</h2>
      {agents.map((a,i)=><Agent key={a.name} a={a} i={i} tz={tz}/>)}{!agents.length&&<Empty data={data} count={agents.length}/>}
    </section><Feed data={data.stream.filter(byAgent)} select={select} tz={tz} ledger={data}/></div>}
    {(tab===1||tab===2)&&<Records key={tab} rows={tab===1?records:apps} apps={tab===2} select={select} tz={tz} ledger={data}/>}
    {tab===3&&<Metrics agents={agents} rows={records} period={period} ledger={data}/>}
    {tab===4&&<section className="box"><h2>{t.tabs[4]}</h2>{runs.map(r=><div key={r.run_id} className="row">
      <div><b>{r.agent}</b><small>{r.kind==='email'?t.email:t.portal} · {r.run_id}</small></div>
      <div><Badge status={r.stage}/><small>{Math.floor(r.elapsed/60)} min {r.elapsed%60} s {t.recorded}</small></div>
      <div><small>{t.start} · {time(r.started_at,tz,'year')}</small><small>{t.signal} · {time(r.updated_at,tz,'year')}</small></div>
    </div>)}{!runs.length&&<Empty data={data} count={runs.length}/>}</section>}
    {selectedRow&&<Detail v={selectedRow} history={data.stream.filter(e=>e.kind==='decision'&&e.key===selected)} close={()=>select('')} tz={tz}/>}
    <footer>{t.footer}<br/>Job Search Relay · Andrés Mauricio Pájaro Solano · @AndiBird</footer>
    </>}</main></>;
}
createRoot(document.getElementById('root')).render(<Dashboard/>);
