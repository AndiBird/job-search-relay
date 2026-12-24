// Pure functions. Shared by the offline page, the CLI and the tests.
// Evidence and identity come from a human or an agent. This code cannot verify a web page.
export function ensure(condition, message) {
  if (!condition) throw new Error(message);
}
export const filled = s => typeof s === 'string' && s.trim().length > 0;
export const record = o => !!o && typeof o === 'object' && !Array.isArray(o);
export const validID = s => filled(s) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
export const utc = s => filled(s) && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(s)
  && Number.isFinite(Date.parse(s)) && new Date(s).toISOString() === (s.includes('.') ? s : s.slice(0, -1) + '.000Z');
export const statuses = ['reserved', 'uncertain', 'not_submitted', 'submitted', 'under_review', 'interview', 'rejected', 'offer', 'withdrawn'];
const list = a => Array.isArray(a) && a.every(filled);
const periods = ['hour', 'day', 'week', 'month', 'year'];
const money = n => Number.isFinite(n) && n >= 0;
function units(p) {
  return /^[A-Z]{3}$/.test(p.currency) && periods.includes(p.period) && ['gross_base','net_base','total'].includes(p.basis);
}

export function validateCriteria(c) {
  ensure(c?.schema_version === 1 && ['active','draft','paused'].includes(c.status), 'criteria.status');
  ensure(c.private_search === true && filled(c.timezone), 'criteria.privacy/timezone');
  new Intl.DateTimeFormat('en', { timeZone: c.timezone });
  ensure([c.target_roles, c.locations, c.official_cv].every(list), 'criteria.roles/locations/cv');
  ensure(Number.isInteger(c.report_limit) && c.report_limit >= 1 && c.report_limit <= 20, 'criteria.report_limit');
  const ids = new Set();
  for (const group of [c.required, c.exclude_if, c.prefer]) {
    ensure(record(group), 'criteria.rules');
    for (const [key, description] of Object.entries(group)) {
      ensure(validID(key) && !ids.has(key) && filled(description), 'criteria.rule_id');
      ids.add(key);
    }
  }
  const p = c.compensation;
  if (p !== null) {
    ensure(record(p) && units(p) && money(p.minimum) && typeof p.inclusive === 'boolean'
      && ['review','allow'].includes(p.unknown), 'criteria.compensation');
  }
  if (c.status === 'active') {
    ensure(utc(c.updated_at) && c.locations.length && c.target_roles.length && c.required.role && c.required.location,
      'criteria.active requires role, location, UTC revision and search scope');
  }
  return c;
}

// Reduce lookalike filenames to a manual review. Never infer a second opening from a new slug.
export function slug(s) {
  ensure(filled(s), 'Missing identity');
  const part = s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  ensure(part.length && part.length <= 100, 'Incomplete or long identity');
  return part;
}

export function keyOf(j) {
  const key = [j.company, j.ats, j.job_id].map(slug).join('--');
  ensure(new TextEncoder().encode(key).length < 240, 'Identity too long');
  return key;
}
export function cleanURL(raw) {
  const u = new URL(raw);
  ensure(u.protocol === 'https:' && !u.username && !u.password, 'Unsafe URL');
  const decoded = decodeURIComponent(u.pathname + u.search + u.hash);
  ensure(!/(?:token|password|signature|session|secret|auth|email|api[_-]?key)\s*[:=]|[\w.+-]+@[\w.-]+\./i.test(decoded), 'Private URL');
  for (const name of [...u.searchParams.keys()]) {
    ensure(!/token|secret|password|signature|session|email|auth|api[_-]?key/i.test(name), 'Private URL');
    if (/^(utm_.+|gclid|fbclid|trk|source_tracking)$/i.test(name)) u.searchParams.delete(name);
  }
  u.searchParams.sort();
  u.pathname = u.pathname.replace(/\/+$/, '') || '/';
  return u.href;
}
function links(j) {
  ensure(j.aliases === undefined || list(j.aliases), 'Invalid aliases');
  return [j.url, ...(j.aliases ?? [])].map(cleanURL);
}
export function collision(j, previous) {
  const linksNow = links(j);
  const key = keyOf(j);
  const exact = previous.find(p => keyOf(p) === key ||
    (slug(j.ats) === slug(p.ats) && p.additional_job_ids?.some(id => slug(id) === slug(j.job_id))) ||
    links(p).some(url => linksNow.includes(url)));
  if (exact) return ['uncertain','reserved','not_submitted'].includes(exact.status) ? 'hold' : 'duplicate';
  const possible = previous.some(p =>
    (slug(j.ats) === slug(p.ats) && slug(j.job_id) === slug(p.job_id)) ||
    (slug(j.company) === slug(p.company) && slug(j.role) === slug(p.role) && slug(j.location) === slug(p.location)));
  return possible ? 'review' : null;
}
function verdict(j, id) {
  const fact = Object.hasOwn(j.evidence ?? {}, id) ? j.evidence[id] : null;
  return filled(fact?.proof) && ['yes','no'].includes(fact.value) ? fact.value : 'unknown';
}

// Nothing here grants permission to submit. Preferences only order candidates that pass hard gates.
export function evaluate(c, j, previous = []) {
  validateCriteria(c);
  const result = (decision, reasons, matches = []) => ({ decision, reasons, matches });
  if (c.status !== 'active') return result('hold', ['inactive']);
  if (!Array.isArray(j.flags) || j.flags.length) return result('risk', ['source']);
  if (![j.company, j.role, j.location, j.ats, j.job_id, j.url].every(filled) || j.verified !== true) {
    return result('review', ['identity']);
  }
  let match;
  try { match = collision(j, previous); } catch { return result('review', ['identity']); }
  if (match) return result(match, [match === 'review' ? 'possible' : 'ledger']);
  const reject = [], review = [];
  // A documented mandatory gap blocks even a packet with otherwise positive rule evidence.
  if (j.near_match != null) reject.push('skills');
  for (const f of j.filters ?? []) {
    (f.outcome === 'excluded' ? reject : review).push(f.criterion);
  }
  for (const id of Object.keys(c.required)) {
    const value = verdict(j, id);
    if (value === 'no') reject.push(id);
    if (value === 'unknown') review.push(id);
  }
  for (const id of Object.keys(c.exclude_if)) {
    if (verdict(j, id) === 'yes') reject.push(id);
  }
  const floor = c.compensation;
  if (floor) {
    const salary = j.vacancy_details?.salary_posted;
    if (salary === null && floor.unknown === 'allow') {
      // Only an explicitly absent range qualifies for this exception.
    } else if (!record(salary) || !money(salary.min) || !money(salary.max) || salary.min > salary.max ||
        !filled(salary.proof) || ['currency','period','basis'].some(k => floor[k] !== salary[k])) {
      review.push('salary');
    } else {
      const meets = n => floor.inclusive ? n >= floor.minimum : n > floor.minimum;
      if (!meets(salary.max)) reject.push('salary');
      else if (!meets(salary.min)) review.push('salary');
    }
  }
  if (reject.length) return result('skip', [...new Set(reject)]);
  if (review.length) return result('review', [...new Set(review)]);
  const matches = Object.keys(c.prefer).filter(k => verdict(j, k) === 'yes');
  return result('shortlist', ['fit'], matches);
}
export function triage(c, jobs, previous = []) {
  const seen = [...previous];
  return jobs.map(job => {
    const result = evaluate(c, job, seen);
    if (['review','shortlist','skip'].includes(result.decision) && !result.reasons.includes('identity')) {
      seen.push({ ...job, status: 'seen' });
    }
    return { job, ...result };
  });
}

export function digest(entries, at = new Date().toISOString()) {
  ensure(utc(at), 'Use UTC');
  const byStatus = {}, verify = [], due = [];
  for (const entry of entries) {
    const s = entry.status;
    ensure(statuses.includes(s), 'Unknown application state');
    byStatus[s] = (byStatus[s] ?? 0) + 1;
    if (['reserved','uncertain'].includes(s)) verify.push(keyOf(entry));
    if (['submitted','under_review','interview','offer'].includes(s) && entry.follow_up_at &&
      utc(entry.follow_up_at) && Date.parse(entry.follow_up_at) <= Date.parse(at)) due.push(keyOf(entry));
  }
  return { total: entries.length, byStatus, verify, due };
}
