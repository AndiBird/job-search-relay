import { cleanURL, keyOf } from './core.mjs';

// Merge only explicit identities. A later alias can bridge two earlier observations.
export function openingKeys(jobs) {
  const parents=new Map(), keys=new Map();
  function root(id) {
    let top=id;
    while(parents.has(top))top=parents.get(top);
    if(top!==id)parents.set(id,top);
    return top;
  }
  for(const job of jobs) {
    const ids=[];
    for(const job_id of [job.job_id,...(job.additional_job_ids??[])]) {
      try { ids.push(keyOf({...job,job_id})); } catch { /* URL-only observation */ }
    }
    for(const url of [job.url,...(job.aliases??[])]) {
      try { ids.push(cleanURL(url)); } catch { /* Never use an unsafe URL as a key. */ }
    }
    if(!ids.length)continue;
    const first=root(ids[0]);
    for(const id of ids) {
      const other=root(id);
      if(other!==first)parents.set(other,first);
    }
    keys.set(job,first);
  }
  return job=>root(keys.get(job));
}

export function observationsFor(journal) {
  const extra=new Map((journal.assessments??[]).map(doc=>[doc.run_id,doc]));
  return journal.vacancies.flatMap(doc=>{
    const linked=extra.get(doc.run_id);
    const byId=new Map(linked?.items.map(row=>[row.id,row]));
    return doc.items.map(job=>{
      const row={...job,...byId.get(job.id),run:doc.run_id,agent_id:doc.agent_id};
      if(linked?.origin==='recorded_reason' && row.filters)
        row.filters=row.filters.map(f=>({...f,proof:job.reason}));
      return row;
    });
  });
}

// An already documented mandatory gap cannot disappear by omitting it from a new packet.
export function recordedGap(job,journal) {
  if(!journal?.assessments?.length)return false;
  const rows=observationsFor(journal);
  const key=openingKeys([job,...rows]);
  return rows.some(row=>row.near_match && key(row)===key(job));
}
