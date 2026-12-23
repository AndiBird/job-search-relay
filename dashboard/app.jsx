import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';

const labels={found:'Encontrada',shortlist:'Preseleccionada',skip:'Descartada',review:'Por revisar',hold:'En espera',
  risk:'Riesgo',duplicate:'Duplicada',submitted:'Enviada',reserved:'Reservada',uncertain:'Sin confirmar',
  not_submitted:'Sin envío',under_review:'En revisión',interview:'Entrevista',offer:'Oferta',rejected:'Rechazada',
  withdrawn:'Retirada',searching:'Buscando',evaluating:'Evaluando',preparing:'Preparando',submitting:'Postulando',
  starting:'Iniciando',following:'Seguimiento',closing:'Cerrando',waiting:'En espera',finished:'Finalizada',
  failed:'Con error',locked:'Portal ocupado',stale:'Sin señal reciente',idle:'Disponible',inactive:'Inactivo',pending:'Pendiente',paused:'Pausado'};
const label=s=>labels[s]||s;
const tabs=['Resumen','Vacantes','Postulaciones','Rendimiento','Ejecuciones'];
const names=['Encontradas','Descartadas','Por revisar','Enviadas','Entrevistas','Ofertas'];
const counts=['found','skip','review','submitted','interview','offer'];
const palette=s=>['rejected','skip','risk','uncertain','failed','stale'].includes(s)?'coral':
  ['offer','shortlist','submitted','interview','finished'].includes(s)?'green':
  ['review','reserved','waiting','hold','found'].includes(s)?'gold':
  ['duplicate','idle','inactive','withdrawn','not_submitted'].includes(s)?'gray':'blue';
function Badge({status}){return <span className={'pill '+palette(status)}>{label(status)}</span>;}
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

const key=location.hash.slice(1)||sessionStorage.getItem('relay');
if(location.hash){history.replaceState({},'','/');sessionStorage.setItem('relay',key);}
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
function time(t,tz,fmt='full'){
  if(!t || isNaN(Date.parse(t)))return 'Sin registro';
  if(t.length===10)return t.split('-').reverse().join('/');
  return new Date(t).toLocaleString('es-CO',{timeZone:tz,hourCycle:'h23',hour:'2-digit',minute:'2-digit',
    ...(fmt==='clock'?{second:'2-digit'}:{month:'short',day:'numeric',...(fmt==='year'?{year:'numeric'}:{})})});
}
function Agent({a,i,tz}){
  return <article className="agent">
    <div className="flex"><Bot n={i}/><strong>{a.name}</strong><Badge status={a.state}/></div>
    <p>{a.state==='stale'?'Comprueba la última señal antes de intervenir.':a.task||
      (a.owns?'Tiene el turno del portal.':a.state==='following'?'Revisando novedades.':'Sin actividad en curso.')}</p>
    {a.last&&<small>Último registro · {time(a.last,tz)}</small>}
    <small>{a.next?'Próximo turno · '+time(a.next.at,tz)+' · '+(a.next.kind==='email'?'Correo':'Portal'):'Sin turno programado'}</small>
  </article>;
}
function Feed({data,tz,select}){
  const [limit,more]=useState(12);
  return <section className="box"><h2>Actividad reciente</h2>
    {!data.length&&<Empty/>}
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
    {limit<data.length&&<button className="link" onClick={()=>more(limit+20)}>Ver más actividad</button>}
  </section>;
}
const Empty=()=> <p className="empty">Sin registros para esta vista.</p>;
function Records({rows,select,tz,apps}){
  const [term,search]=useState(''),[status,filter]=useState('');
  const normalized=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const filtered=rows.filter(v=>(!status||v.status===status)&&normalized([v.role,v.company,v.agent,v.reason,v.location,v.source,v.job_id].join(' ')).includes(normalized(term.trim())));
  return <section className="box">
    <div className="filters"><h2>{apps?'Postulaciones':'Vacantes'} <span>{filtered.length}</span></h2>
    <input type="search" aria-label="Buscar" placeholder="Buscar empresa, cargo o motivo" value={term} onChange={e=>search(e.target.value)}/>
    <select aria-label="Estado" onChange={e=>filter(e.target.value)} value={status}>
      <option value="">Todos los estados</option>{[...new Set([...rows.map(v=>v.status),status])].filter(Boolean).map(k=><option key={k} value={k}>{label(k)}</option>)}
    </select></div>
    {filtered.map(v=><button key={v.key} className="row" onClick={()=>select(v.key)}>
       <div><b>{v.role}</b><small>{[v.company,v.location].filter(Boolean).join(' · ')}</small></div>
       <div><Badge status={v.status}/>{v.reason&&!apps&&<p>{v.reason}</p>}
       {v.follow_up_at&&<small>Seguimiento · {time(v.follow_up_at,tz,'year')}</small>}</div>
       <div><strong>{v.agent}</strong><small>{time(v.at,tz,'year')}{v.legacy?' · Histórico':''}</small></div><span>›</span>
    </button>)}
    {!filtered.length&&<Empty/>}
  </section>;
}
function Detail({v,close,tz,history}){
  const ref=useRef(null);
  useEffect(()=>{ref.current.showModal();},[]);
  const d=v.details, p=d.salary_posted;
  const salary=typeof p==='string'?p:p?[p.currency,p.min.toLocaleString('es-CO')+' – '+p.max.toLocaleString('es-CO'),p.period,p.basis].join(' '):null;
  const fields=[['Salario publicado',salary||'Sin información'],['Modalidad',d.modality],['Jornada',d.work_schedule],['Contrato',d.contract_type],
    ['Nivel',d.seniority],['Requisitos',d.key_requirements?.join(' · ')],['Empresa',d.company_summary],['Funciones',d.role_summary],
    ['Perfil',d.fit_notes],['Fuente',v.source],['Referencia',v.job_id],['CV utilizado',d.cv_used],['Copia privada',d.archiveURL?
      <a href={d.archiveURL} target="_blank" rel="noopener noreferrer">{d.archive} ↗</a>:d.archive],
    ['Seguimiento',v.follow_up_at&&time(v.follow_up_at,tz,'year')]];
  return <dialog ref={ref} onClose={close} aria-label="Detalle de la vacante">
    <button className="close" aria-label="Cerrar" onClick={()=>ref.current.close()}>×</button>
    <Badge status={v.status}/><h2>{v.role}</h2><p>{[v.company,v.location,v.agent].filter(Boolean).join(' · ')}</p>
    {v.reason&&<div className={'reason '+palette(v.status)}><b>{v.status==='skip'?'Motivo del descarte':'Evaluación'}</b>{v.reason}</div>}
    {v.timeline?.length>0&&<><h3>Historial de postulación</h3>{v.timeline.map((e,i)=><div key={i} className="step">
      <Badge status={e.status}/><small>{time(e.at,tz,'year')}</small></div>)}</>}
    {v.legacy&&<small>Registro histórico. Algunos datos pueden estar incompletos.</small>}
    <dl>{fields.filter(([,value])=>value).map(([k,value])=><div key={k}><dt>{k}</dt><dd>{value}</dd></div>)}</dl>
    {v.url&&<a href={v.url} rel="noopener noreferrer" target="_blank">Abrir la vacante ↗</a>}
    {history.length>1&&<><h3>Decisiones registradas</h3>{history.map((e,i)=><p key={i}>{time(e.at,tz)} · {e.agent} · {label(e.status)}<br/>{e.text}</p>)}</>}
  </dialog>;
}
const rate=m=>m.conversion===null?'—':m.conversion+' %';
function Metrics({agents,rows,period}){
  const sources=new Map();
  for(const v of rows){
    const k=v.source||'Sin fuente';
    const r=sources.get(k)||[0,0,0];
    r[0]++;if(v.confirmed)r[1]++;
    if(v.timeline?.some(e=>e.status==='interview'))r[2]++;
    sources.set(k,r);
  }
  return <div className="stack"><section className="box"><h2>Resultados por agente</h2>
    <div className="scroll"><table><thead><tr><th>Agente</th>{names.map(n=><th key={n}>{n}</th>)}<th>Conversión histórica</th></tr></thead>
    <tbody>{agents.map(a=><tr key={a.name}><th>{a.name}</th>{counts.map(k=><td key={k}>{a.metrics[k][period]}</td>)}<td>{rate(a.metrics)}</td></tr>)}</tbody></table></div>
    <p>Conversión histórica = postulaciones que llegaron a entrevista ÷ envíos confirmados. Un guion indica que aún no hay envíos.</p>
    </section><section className="box"><h2>Fuentes · histórico</h2>
    <div className="scroll"><table><thead><tr><th>Fuente</th><th>Vacantes</th><th>Enviadas</th><th>Entrevistas</th></tr></thead>
    <tbody>{[...sources].sort((a,b)=>b[1][0]-a[1][0]).map(([k,values])=><tr key={k}><th>{k}</th>{values.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody></table></div>
    {!sources.size&&<Empty/>}</section></div>;
}
function Main(){
  const {data,source,error,synced}=useStream();
  const [tab,change]=useState(0),[who,filter]=useState(''),[selected,select]=useState(''),[period,setPeriod]=useState('total');
  const tz=data?.timezone, byAgent=x=>!who||x.agent===who;
  const agents=data?.agents.filter(a=>!who||a.name===who);
  const m=who?agents?.[0]?.metrics:data?.totals;
  const records=data?.vacancies.filter(byAgent), apps=data?.applications.filter(byAgent),runs=data?.runs.filter(byAgent);
  const selectedRow=records?.find(v=>v.key===selected);
  const alerts=apps?.filter(x=>['uncertain','reserved'].includes(x.status));
  const messages={auth:'Abre el enlace privado completo desde la terminal.',denied:'Lectura bloqueada. Verifica que el registro sea privado, su ID, los permisos y el formato de los archivos.',
    unavailable:'Lectura interrumpida. Comprueba el registro. Se reintentará automáticamente.',offline:'Conexión interrumpida. Comprueba que el panel siga abierto en tu equipo.'};
  return <><header><div className="wrap flex"><Mark/><strong>Job Search Relay</strong><small>v1.1.0</small>
    <div className="live">{source==='demo'&&<span className="demo">Demo</span>}
    <i className={error?'bad':''}/>{error?'Sin conexión':data?'Conectado':'Conectando'}</div>
  </div></header>
  <main className="wrap">
    {error&&<p className="warning" role="alert">{messages[error]} {data?'Mostrando la última lectura.':''}</p>}
    {data&&<>
    <div className="title"><div><h1>Mi búsqueda</h1><small>{source==='demo'?'Datos ficticios':source==='local'?'Carpeta local':'GitHub privado'} · {time(synced,tz,'clock')} · {tz}</small></div>
    <div className="tools"><select aria-label="Agente" value={who} onChange={e=>filter(e.target.value)}>
      <option value="">Todos los agentes</option>{data.agents.map(a=><option key={a.name}>{a.name}</option>)}</select>
    <div className="switch">{[['today','Hoy'],['total','Total']].map(([k,n])=><button aria-pressed={period===k} key={k} onClick={()=>setPeriod(k)}>{n}</button>)}</div></div></div>
    {data.paused&&<p className="warning">Búsqueda en pausa. Revisa los criterios antes de retomar.</p>}
    {data.invalid>0&&<p className="warning">Se omitieron {data.invalid} registros de actividad incompletos.</p>}
    {alerts?.length>0&&<button className="warning" onClick={()=>change(2)}>Verifica {alerts.length} reserva(s) o envío(s) sin confirmar antes de reintentar. Ver postulaciones →</button>}
    {m&&<section className="stats" aria-label="Indicadores">{counts.map((id,i)=><div key={id}><span>{names[i]}</span><b>{m[id][period]}</b></div>)}</section>}
    <nav>{tabs.map((n,i)=><button key={n} aria-pressed={tab===i} onClick={()=>change(i)}>{n}</button>)}</nav>
    {tab===0&&<div className="overview"><section className="agents"><h2>Mis agentes</h2>
      {agents.map((a,i)=><Agent key={a.name} a={a} i={i} tz={tz}/>)}{!agents.length&&<Empty/>}
    </section><Feed data={data.stream.filter(byAgent)} select={select} tz={tz}/></div>}
    {(tab===1||tab===2)&&<Records key={tab} rows={tab===1?records:apps} apps={tab===2} select={select} tz={tz}/>}
    {tab===3&&<Metrics agents={agents} rows={records} period={period}/>}
    {tab===4&&<section className="box"><h2>Ejecuciones</h2>{runs.map(r=><div key={r.run_id} className="row">
      <div><b>{r.agent}</b><small>{r.kind==='email'?'Correo':'Portal'} · {r.run_id}</small></div>
      <div><Badge status={r.stage}/><small>{Math.floor(r.elapsed/60)} min {r.elapsed%60} s registrados</small></div>
      <div><small>Inicio · {time(r.started_at,tz,'year')}</small><small>Última señal · {time(r.updated_at,tz,'year')}</small></div>
    </div>)}{!runs.length&&<Empty/>}</section>}
    {selectedRow&&<Detail v={selectedRow} history={data.stream.filter(e=>e.kind==='decision'&&e.key===selected)} close={()=>select('')} tz={tz}/>}
    <footer>Solo lectura · Hoy y Total cambian los indicadores. El historial conserva todas las fechas.<br/>Job Search Relay · Andrés Mauricio Pájaro Solano · @AndiBird</footer>
    </>}</main></>;
}
createRoot(document.getElementById('root')).render(<Main/>);
