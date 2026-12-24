import { createHash } from 'node:crypto';
import { ensure, filled, record, utc } from './core.mjs';
import { text } from './journal.mjs';

// A status change alone is never a verified invitation. The agent verifies the source
// and application before recording a new, stable evidence reference for this round.
export function validateAdvance(event,history=[]) {
  const {advance,from,to,evidence}=event;
  ensure(record(advance) && Object.keys(advance).every(k=>['kind','source','verified','summary'].includes(k)) &&
    advance.verified===true && ['portal','email','candidate'].includes(advance.source) &&
    text(advance.summary) && text(evidence,160),'Missing verified process evidence');
  ensure(['submitted','under_review','interview'].includes(from) &&
    (advance.kind==='next_stage' ? to===(from==='interview'?'interview':'under_review') :
      ['virtual_interview','onsite_interview','interview'].includes(advance.kind) && to==='interview'),
    'Invalid advancement');
  ensure(!history.some(h=>h.evidence===evidence),'Already recorded evidence');
}

export function confirmedAdvance(entry) {
  const history=entry.history;
  const event=Array.isArray(history) && history.at(-1);
  if(!event?.advance || !utc(entry.submitted_on) || !filled(entry.receipt) || event.to!==entry.status ||
    !utc(event.at) || event.at!==entry.updated_at || Date.parse(event.at)<Date.parse(entry.submitted_on) ||
    event.evidence===entry.receipt)return null;
  try { validateAdvance(event,history.slice(0,-1)); } catch { return null; }
  return event.advance;
}

// For a trusted agent only, after authorization. Never call from the dashboard, CLI
// summaries or background polling. The adapter must open the exact restricted object.
export async function preparationContext(entry,readArchive) {
  const advance=confirmedAdvance(entry);
  if(!advance)return null;
  const d=entry.vacancy_details, archive=d?.cv_sent_archive;
  ensure(filled(d?.role_summary) && Array.isArray(d.key_requirements) && d.key_requirements.every(filled),
    'Verify the original description first');
  ensure(archive?.private_verified===true && filled(archive.ref) && !/^(https?|file|data):/i.test(archive.ref) &&
    typeof readArchive==='function','Exact private résumé required');
  const file=await readArchive(archive.ref);
  ensure(file?.ref===archive.ref && file.private_verified===true && file.bytes instanceof Uint8Array &&
    file.bytes.length>0 && (archive.sha256===undefined ||
      createHash('sha256').update(file.bytes).digest('hex')===archive.sha256.toLowerCase()),'Verify the archived résumé');
  return {company:entry.company,role:entry.role,description:d.role_summary,requirements:d.key_requirements,
    stage:advance.kind,process:advance.summary,resume:file.bytes};
}
