import React,{useMemo} from 'react';
import {insights,validRange} from '../src/insights.mjs';
import {emptyKey} from './view.mjs';

export function Skills({near,t}) {
  return <dl className="skills">
    {[[t.met,near.met],[t.gaps,near.missing_required]].map(([title,skills])=>
      <div key={title}><dt>{title}</dt><dd>{skills.map(s=><p key={s.name}><b>{s.name}</b> · {s.proof}</p>)}</dd></div>)}
    {!!near.optional?.length&&<div><dt>{t.optional}</dt><dd>{near.optional.join(' · ')}</dd></div>}
  </dl>;
}

function Examples({rows,locale:{t,time},tz,near=false}) {
  return rows.map(row=><article className="example" key={row.key}>
    <strong>{row.company} · {row.role}</strong>
    <small>{time(row.at,tz,'year')} · {row.agent} · {row.run}/{row.id}</small>
    <p>{row.reason}</p>
    {row.proof&&row.proof!==row.reason&&<p>{row.proof}</p>}
    {near&&<Skills near={row} t={t}/>}
    {row.url&&<a href={row.url} rel="noopener noreferrer" target="_blank">{t.open} ↗</a>}
  </article>);
}

function Ranking({title,rows,locale,tz,skills=false,data}) {
  const empty=emptyKey(data,rows.length);
  return <div className="ranking">
    {title&&<h3>{title}</h3>}
    {empty&&<p>{locale.t[empty]}</p>}
    {rows.map(row=>{
      const name=skills?row.name:locale.label(row.name);
      return <details key={row.name}>
        <summary><span>{name}</span><meter aria-hidden="true" value={row.count} max={rows[0].count}/>
          <b>{row.count}</b></summary>
        <Examples rows={row.examples} locale={locale} tz={tz}/>
      </details>;
    })}
  </div>;
}

export function Insights({data,agent,period,locale}) {
  const {t}=locale, tz=data.timezone;
  const [dates,setDates]=React.useState({from:'',to:''});
  const custom=dates.from||dates.to;
  const {from,to}=!custom&&period==='today'?{from:data.today,to:data.today}:dates;
  const result=useMemo(()=>validRange(from,to)?insights(data,{agent,from,to}):null,[data,agent,from,to]);
  const shared={locale,tz,data};
  return <div className="stack insights">
    <section className="box">
      <div className="filters">
        <h2>{t.range}</h2>
        {['from','to'].map(k=><label key={k}>{t[k]}
          <input type="date" value={k==='from'?from:to} onChange={e=>setDates({from,to,[k]:e.target.value})}/>
        </label>)}
        <button className="link" onClick={()=>setDates({from:'',to:''})}>{t.reset}</button>
      </div>
      {result?<><div className="flex coverage"><b>{t.coverage} · {result.classified}</b>
        <small>{t.unclassified} · {result.unclassified.length}</small>
        <small>{t.unidentified} · {result.unidentified}</small></div>
        <p>{t.definition}</p></>:<p role="alert">{t.invalidDates}</p>}
    </section>
    {result&&<>
      <div className="insight-grid">
        <section className="box"><h2>{t.diagnostic}</h2>
          {['excluded','unreported','pending'].map(k=>
            <Ranking key={k} rows={result[k]} title={t[k]} {...shared}/>)}
          {!!result.unclassified.length&&<details className="unclassified">
            <summary>{t.unclassified} ({result.unclassified.length})</summary>
            <Examples rows={result.unclassified} {...shared}/>
          </details>}
        </section>
        <section className="box radar"><h2>{t.radar}</h2><p>{t.radarHint}</p>
          <Ranking rows={result.radar} skills {...shared}/>
          <h3>{t.near} ({result.nearMatches.length})</h3>
          {result.nearMatches.map(row=><details key={row.key} className="near">
            <summary>{row.company} · {row.role}<small>{t.gaps} · {row.missing_required.map(s=>s.name).join(', ')}</small></summary>
            <Examples rows={[row]} near {...shared}/>
          </details>)}
        </section>
      </div>
    </>}
  </div>;
}
