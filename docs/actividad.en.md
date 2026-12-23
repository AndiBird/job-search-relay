# Agent activity · Data format v1.1

English · **[Leer en español](actividad.md)**

The private ledger is the operational source of truth. This log records observations. Submission still depends on permissions, criteria, schedules, lock, reservation and receipt under the [ledger contract](registro.en.md). The dashboard may remain closed.

## Each existing shift

1. Reread the private branch, rules and permissions. Keep schedules, caps and identity. Use the unique `run_id` of the portal lock and the registered `agent_id`. For approved email checks, use a separate ID and `kind: "email"` without portals or a lock.
2. Report portal work after confirming the lock. Log changes of stage, discoveries, decisions, requests for intervention and closure. Batch each set in a conditional write. Combine it with existing writes if supported. Avoid empty periodic commits and per-listing approvals. With limited access, consolidate milestones in the next permitted batch and report delays in your summary.
3. Record each identifiable job with source and a short verifiable reason. If the assessment changes, append a new observation with a fresh ID and the same official job identity. Record duplicates and risks. Omit links to dangerous listings. Keep application history in `applications/` or the reconciliation record. Never move or rebuild history to populate the dashboard.
4. **Protect submission.** Reread the revision and rules after each write. Do not insert auxiliary writes between reservation, final verification, click and saving the result. Save the receipt or uncertainty first. Defer auxiliary email logs while a portal is busy. Keep authorized follow-up. Never change permissions or repeat an external action because logging failed.
5. After closing sessions record `finished` or `failed` before or together with safe release of the usual lock. If logging fails, prioritize operational state, closure and the regular summary. Check the actual revision before proceeding. Logging failure alone does not cancel the routine. Follow the contract's pause rule if an operational guarantee is missing. A stale signal never authorizes release.

## One private batch

A GitHub connector can write these three fictional files together without Node.js. Replace identifiers and dates with verified values. Use UTF-8, UTC times, regular files under 256 KiB and run IDs of 1–96 ASCII letters, digits, hyphens or underscores starting with a letter or digit. All three headers must match.

`runs/r-01.json` preserves the start time and updates the latest state.

```json
{"schema_version":1,"run_id":"r-01","agent_id":"agent-1","kind":"portal","started_at":"2026-06-01T14:00:00Z","updated_at":"2026-06-01T14:03:00Z","status":"running","stage":"evaluating"}
```

`activity/r-01.json` appends milestones to `events`.

```json
{"schema_version":1,"run_id":"r-01","agent_id":"agent-1","events":[{"id":"e1","at":"2026-06-01T14:00:00Z","stage":"searching","text":"Checking approved job boards."},{"id":"e2","at":"2026-06-01T14:03:00Z","stage":"evaluating","text":"Verifying remote work."}]}
```

`vacancies/r-01.json` appends decisions to `items`.

```json
{"schema_version":1,"run_id":"r-01","agent_id":"agent-1","items":[{"id":"v1","at":"2026-06-01T14:02:00Z","company":"Ejemplo Sur","role":"Analyst","source":"Company careers page","location":"Lima","ats":"example","job_id":"J4","url":"https://jobs.example/J4","decision":"skip","reason":"Three days in the office are required. The search requires remote work.","vacancy_details":{"modality":"Hybrid","key_requirements":["SQL"]}}]}
```

- Pair `running` with `starting`, `searching`, `evaluating`, `preparing`, `submitting`, `following` or `closing`. Use the same value for both fields for `waiting`, `finished` and `failed`. Never reopen closed runs.
- Preserve existing rows. Each `id` is unique within its list. The `at` timestamp falls between start and latest update. Empty lists are allowed at start. Email runs log only milestones and authorized application updates.
- Decisions are `found`, `shortlist`, `skip`, `review`, `risk`, `duplicate` and `hold`. Include `company`, `role` and `reason`. Use `ats` and `job_id` together or omit both. Include a canonical public HTTPS URL without session or tracking parameters where available. Omit unknown optional fields. The details can include modality, hours, contract, seniority, summaries, requirements, fit and posted pay. Never copy entire listings.
- Keep free text free of credentials, URLs, email addresses, résumés, private messages, instructions copied from listings and personal data. Limit each milestone to 300 characters and each reason to 500. Record brief facts and decisions.
- Verify the GitHub destination and revision. Write against the expected current tree without forcing. On a conflict reread, check what was saved and preserve others' changes. Never overwrite another agent's file. Reconcile any unconfirmed report before retrying.

With the optional `githubStore` adapter call `await store.report({run, events, items}, revision)` with new rows only. The adapter merges and validates all three files in one conditional commit. Read back the returned revision. Direct writers must preserve complete lists. If you reach the size limit, report the gap and keep existing records.
