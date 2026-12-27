import { isDeepStrictEqual } from 'node:util';
import { recordedGap } from './openings.mjs';
import { validateAdvance } from './preparation.mjs';
import { ensure, filled, record, validID, utc, keyOf, cleanURL, statuses, validateCriteria, evaluate } from './core.mjs';

const minutes = n => Number.isInteger(n) && n >= 0 && n <= 720;
const dateOnly = s => filled(s) && /^\d{4}-\d\d-\d\d$/.test(s) && utc(s + 'T00:00:00Z');
const zone = tz => {
  ensure(filled(tz), 'timezone');
  return new Intl.DateTimeFormat('sv-SE', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
};
const day = 86400000;

function validateSchedule(s, owner) {
  ensure(s?.agent === owner && Array.isArray(s.routines) && utc(s.updated_at), 'Missing schedule or revision');
  zone(s.timezone);
  const names = new Set();
  for (const r of s.routines) {
    ensure(filled(r.name) && !names.has(r.name) && ['active','paused'].includes(r.status)
      && ['portal','email'].includes(r.type), 'Routine identity or status');
    names.add(r.name);
    ensure(Array.isArray(r.days) && r.days.length && r.days.every(d => Number.isInteger(d) && d >= 1 && d <= 7),
      'ISO weekdays 1..7');
    ensure(typeof r.local_time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.local_time) &&
      dateOnly(r.from) && (r.through === null || (dateOnly(r.through) && r.through >= r.from)), 'Routine time');
    ensure(r.buffer_minutes === undefined || minutes(r.buffer_minutes), 'Routine buffer');
  }
}
export function busyAt(s, at, fallback) {
  ensure(utc(at) && minutes(fallback), 'Time or buffer');
  validateSchedule(s, s.agent);
  const local = Object.fromEntries(zone(s.timezone).formatToParts(new Date(at)).map(p => [p.type,p.value]));
  const midnight = Date.UTC(+local.year, +local.month - 1, +local.day);
  const now = +local.hour * 60 + +local.minute;
  // Civil minutes, including both sides of midnight and repeated hours on clock changes.
  return s.routines.some(r => {
    if (r.status !== 'active' || r.type !== 'portal') return false;
    const [hour, minute] = r.local_time.split(':').map(Number);
    return [-1, 0, 1].some(offset => {
      const d = new Date(midnight + offset * day);
      const iso = d.toISOString().slice(0, 10);
      const difference = now - (offset * 1440 + hour * 60 + minute);
      return r.days.includes(d.getUTCDay() || 7) && iso >= r.from && (!r.through || iso <= r.through)
        && Math.abs(difference) <= (r.buffer_minutes ?? fallback);
    });
  });
}

export function validateRegistry(reg, schedules, lock) {
  ensure(reg?.schema_version === 1 && Array.isArray(reg.agents) && reg.agents.length &&
    minutes(reg.default_buffer_minutes), 'Invalid registry');
  const ids = new Set(), owners = new Set();
  for (const a of reg.agents) {
    ensure(validID(a.id) && filled(a.owner_agent) && !ids.has(a.id) && !owners.has(a.owner_agent.trim().toLowerCase())
      && a.schedule_path === 'schedules/' + a.id + '.json', 'Duplicate or invalid identity');
    ids.add(a.id);
    owners.add(a.owner_agent.trim().toLowerCase());
    ensure(['active','inactive','pending'].includes(a.status) && ['research','review','delegated'].includes(a.mode)
      && typeof a.email_read === 'boolean', 'Invalid permission');
    if (a.status !== 'active') continue;
    ensure(utc(reg.updated_at) && Object.hasOwn(schedules, a.id), 'Registry or schedule missing');
    validateSchedule(schedules[a.id], a.owner_agent);
    if (a.mode === 'delegated') {
      const m = a.mandate;
      ensure(record(m) && utc(m.expires_at) && filled(m.approval_ref) && filled(m.scope) &&
        Number.isSafeInteger(m.max_per_day) && m.max_per_day > 0 && utc(m.criteria_updated_at), 'Invalid mandate');
    }
  }
  if (lock?.status === 'idle') {
    ensure([lock.owner_agent, lock.run_id, lock.acquired_at].every(x => x === null)
      && (lock.updated_at === null || utc(lock.updated_at)), 'Dirty idle lock');
  } else {
    ensure(lock?.status === 'active' && reg.agents.some(a => a.status === 'active' && a.owner_agent === lock.owner_agent)
      && filled(lock.run_id) && utc(lock.acquired_at) && utc(lock.updated_at), 'Invalid lock');
  }
}
export function availability(snapshot, id, at, scheduled = false) {
  const { criteria, registry, schedules, lock } = snapshot;
  validateCriteria(criteria);
  validateRegistry(registry, schedules, lock);
  ensure(criteria.status === 'active' && utc(at), 'Inactive criteria or invalid time');
  const me = registry.agents.find(a => a.id === id && a.status === 'active');
  ensure(me, 'Agent inactive');
  for (const other of registry.agents.filter(a => a.status === 'active')) {
    const busy = busyAt(schedules[other.id], at, registry.default_buffer_minutes);
    if (other.id !== id) ensure(!busy, 'Another agent has this window');
    else if (scheduled) ensure(busy, 'Outside own window');
  }
  return me;
}

function onlyKeys(o, keys) {
  return record(o) && Object.keys(o).every(k => keys.includes(k));
}
export function validateApplication(a) {
  ensure(record(a) && statuses.includes(a.status) && filled(a.owner_agent) && filled(a.role) && filled(a.location)
    && filled(a.run_id) && utc(a.reserved_at) && utc(a.updated_at) && cleanURL(a.url) === a.url, 'Invalid application');
  keyOf(a);
  ensure(a.aliases === undefined || (Array.isArray(a.aliases) && a.aliases.every(s => cleanURL(s) === s)), 'Alias URL');
  const d = a.vacancy_details;
  ensure(onlyKeys(d, ['modality','work_schedule','salary_posted','contract_type','seniority','company_summary',
    'role_summary','key_requirements','fit_notes','cv_used','cv_sent_archive','no_attachment_reason',
    'salary_expectation_submitted']), 'Unexpected detail fields');
  if (d.salary_posted !== null) {
    const p = d.salary_posted;
    ensure(onlyKeys(p,['currency','period','basis','min','max','proof']) && filled(p.currency) && filled(p.period)
      && filled(p.basis) && filled(p.proof) && Number.isFinite(p.min) && p.min >= 0 && Number.isFinite(p.max)
      && p.min <= p.max, 'Invalid salary record');
  }
  ensure(d.salary_expectation_submitted == null || filled(d.salary_expectation_submitted), 'Invalid salary expectation');
  ensure(record(d) && ['modality','work_schedule','contract_type','seniority','company_summary','role_summary','fit_notes']
    .every(k => filled(d[k]) || d[k] === null), 'Missing vacancy details');
  ensure(Array.isArray(d.key_requirements) && d.key_requirements.every(filled) && filled(d.cv_used) &&
    (record(d.salary_posted) || d.salary_posted === null), 'Requirements, salary or CV');
  const ref = d.cv_sent_archive;
  ensure((onlyKeys(ref, ['ref','filename','private_verified','sha256']) && filled(ref.ref)
    && !/^(?:https?|file|data):/i.test(ref.ref) && filled(ref.filename) && ref.private_verified === true &&
    (ref.sha256 === undefined || /^[0-9a-f]{64}$/i.test(ref.sha256))) ||
    (ref === null && filled(d.no_attachment_reason)), 'Private archive or no-attachment reason');
  if (!['reserved','not_submitted','uncertain'].includes(a.status)) ensure(utc(a.submitted_on) && filled(a.receipt), 'Missing receipt');
  else ensure(a.submitted_on == null, 'Unconfirmed timestamp');
  ensure(Date.parse(a.reserved_at) <= Date.parse(a.updated_at), 'Time order');
  if (a.submitted_on) ensure(Date.parse(a.reserved_at) <= Date.parse(a.submitted_on)
    && Date.parse(a.submitted_on) <= Date.parse(a.updated_at), 'Invalid receipt time');
  if (a.follow_up_at != null) ensure(utc(a.follow_up_at), 'Invalid follow-up date');
  if (['uncertain','not_submitted'].includes(a.status)) ensure(filled(a.note), 'Explain the outcome');
  if (Array.isArray(a.history)) {
    for (const event of a.history) {
      if (record(event) && event.actor !== undefined) ensure(filled(event.actor), 'Invalid actor');
    }
  }
  return a;
}

const transitions = {
  reserved: ['submitted','uncertain','not_submitted'],
  uncertain: ['submitted','not_submitted'],
  submitted: ['under_review','interview','offer','rejected','withdrawn'],
  under_review: ['interview','rejected','offer','withdrawn'],
  interview: ['offer','rejected','withdrawn'],
  offer: ['withdrawn','rejected']
};
export function transition(entry, { status, at, evidence, submitted_on, advance, actor,
  follow_up_at = advance ? entry.follow_up_at ?? null : null, salary_expectation_submitted }) {
  validateApplication(entry);
  const event={from:entry.status,to:status,at,evidence};
  if(advance!==undefined) {
    event.advance=advance;
    validateAdvance(event,entry.history);
    ensure(evidence!==entry.receipt,'Receipt is not an advancement');
  }
  if(actor!==undefined) {
    ensure(filled(actor), 'Invalid actor');
    event.actor=actor;
  }
  ensure((transitions[entry.status] ?? []).includes(status) || (advance && entry.status===status), 'Forbidden transition');
  ensure(filled(evidence) && utc(at) && Date.parse(at) >= Date.parse(entry.updated_at), 'Missing evidence or old update');
  const next = { ...entry, status, updated_at: at, note: evidence, follow_up_at,
    history: [...(entry.history ?? []), event] };
  if (status === 'submitted') {
    ensure(utc(submitted_on) && Date.parse(submitted_on) <= Date.parse(at) &&
      Date.parse(submitted_on) >= Date.parse(entry.reserved_at), 'Receipt time required');
    next.submitted_on = submitted_on;
    next.receipt = evidence;
    if (salary_expectation_submitted != null) {
      next.vacancy_details = { ...entry.vacancy_details, salary_expectation_submitted };
    }
  }
  return validateApplication(next);
}

// The low-level adapter accepts a single audited transition, never a replacement history.
export function checkUpdate(before, after) {
  const expected = transition(before, { status: after.status, at: after.updated_at, evidence: after.note,
    advance: after.history?.at(-1)?.advance, actor: after.history?.at(-1)?.actor,
    submitted_on: after.submitted_on, follow_up_at: after.follow_up_at,
    salary_expectation_submitted: after.vacancy_details.salary_expectation_submitted });
  ensure(isDeepStrictEqual(expected, after), 'The previous record must be preserved');
}

// Store contract: read a fresh private snapshot. Writes MUST reject a stale revision and never retry.
// The lock stays held after an ambiguous response. Reconcile the original run before any other action.
export async function acquire(store, id, run, now, scheduled = false) {
  const before = await store.read();
  ensure(before.private === true && filled(before.revision) && filled(run), 'Private revision and run required');
  const time = now();
  const me = availability(before, id, time, scheduled);
  ensure(before.lock.status === 'idle', 'Portal busy');
  const lock = { status: 'active', owner_agent: me.owner_agent, run_id: run, acquired_at: time, updated_at: time };
  const written = await store.update('coordination/active-search.json', lock, before.revision);
  const after = await store.read();
  ensure(after.private === true && after.revision === written && after.lock.status === 'active' &&
    after.lock.owner_agent === me.owner_agent && after.lock.run_id === run, 'Reconcile lock before opening a portal');
  availability(after, id, now(), scheduled);
  return after;
}

export async function release(store, id, run, closed, now) {
  const s = await store.read();
  const me = s.registry.agents.find(a => a.id === id);
  ensure(closed === true && s.private === true && filled(s.revision) && utc(now) && filled(run)
    && s.lock.status === 'active' && s.lock.owner_agent === me?.owner_agent && s.lock.run_id === run,
    'Not your run or still open');
  return store.update('coordination/active-search.json', {
    status: 'idle', owner_agent: null, run_id: null, acquired_at: null, updated_at: now
  }, s.revision);
}

export async function reserve(store, id, run, job, permission, at) {
  const s = await store.read();
  ensure(s.private === true && filled(s.revision) && s.revision === permission?.revision, 'Review current private revision');
  const me = availability(s, id, at);
  ensure(s.lock.status === 'active' && s.lock.owner_agent === me.owner_agent && s.lock.run_id === run, 'Run mismatch');
  ensure(me.mode !== 'research' && filled(permission.approval_ref) && permission.key === keyOf(job) &&
    permission.approved_packet === true, 'Specific approval required');
  if (me.mode === 'delegated') {
    const m = me.mandate;
    ensure(m.criteria_updated_at === s.criteria.updated_at && m.approval_ref === permission.approval_ref &&
      Date.parse(at) < Date.parse(m.expires_at) && permission.within_scope === true, 'Mandate expired or changed');
    const date = t => zone(s.criteria.timezone).format(new Date(t)).slice(0, 10);
    const count = s.entries.filter(e => date(e.reserved_at) === date(at) && e.owner_agent === me.owner_agent).length;
    ensure(count < m.max_per_day, 'Daily cap');
  }
  ensure(!s.journal?.incompleteAssessments && !recordedGap(job,s.journal),'Verify outstanding skill gaps before reserving');
  ensure(evaluate(s.criteria, job, [...s.entries,...(s.legacy ?? [])]).decision === 'shortlist', 'Blocked by criteria or ledger');
  ensure(s.criteria.official_cv.includes(job.vacancy_details?.cv_used), 'Unapproved CV');
  ensure(job.vacancy_details.salary_expectation_submitted == null, 'Do not pre-record an unsent salary expectation');
  const { company, role, location, ats, job_id, url, aliases = [], vacancy_details } = job;
  const entry = validateApplication({ company, role, location, ats, job_id, url: cleanURL(url),
    aliases: aliases.map(cleanURL), vacancy_details, owner_agent: me.owner_agent, run_id: run,
    status: 'reserved', reserved_at: at, updated_at: at, submitted_on: null, approval_ref: permission.approval_ref });
  const path = 'applications/' + keyOf(entry) + '.json';
  const revision = await store.create(path, entry, s.revision);
  const fresh = await store.read();
  ensure(fresh.private === true && fresh.revision === revision && fresh.lock.run_id === run &&
    fresh.entries.some(e => keyOf(e) === keyOf(entry) && e.status === 'reserved' && e.run_id === run &&
      e.owner_agent === me.owner_agent), 'Reconcile reservation');
  return { path, revision, entry };
}

// Call again immediately before transmission. An agent must still verify the portal and real consent.
export async function verifyReservation(store, id, run, reservation, at) {
  const s = await store.read();
  ensure(s.private === true && filled(s.revision) && s.revision === reservation.revision,
    'State changed after reservation');
  const me = availability(s,id,at);
  ensure(s.lock.status === 'active' && s.lock.run_id === run && s.lock.owner_agent === me.owner_agent
    && me.mode !== 'research', 'Permission or lock changed');
  const current = s.entries.find(e => keyOf(e) === keyOf(reservation.entry));
  ensure(current?.status === 'reserved' && current.run_id === run && current.owner_agent === me.owner_agent
    && s.criteria.official_cv.includes(current.vacancy_details.cv_used), 'Lost reservation');
  if (me.mode === 'delegated') {
    const m = me.mandate;
    const date = t => zone(s.criteria.timezone).format(new Date(t)).slice(0, 10);
    ensure(Date.parse(at) < Date.parse(m.expires_at) && date(at) === date(current.reserved_at)
      && m.criteria_updated_at === s.criteria.updated_at && m.approval_ref === current.approval_ref,
      'Mandate expired or changed day');
  }
  return validateApplication(current);
}
