# Agent activity · Data format v1.1 and 1.3 extension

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

## Version 1.3 · Linked assessments

During an already authorized portal shift, document exclusions and outstanding checks with their evidence. Keep the v1.1 files in their original format. Add `assessments/<run_id>.json` to the same private batch for identifiable `skip` or `review` rows. The pair `run_id` and `id` links each assessment to one observation in `vacancies/`. Keep the same `agent_id`. Older readers can still read the original journal. If evidence is insufficient, keep the actual reason and leave the decision unclassified.

For this fictional example, append a second row to `items` in the earlier `vacancies/r-01.json`.

```json
{"id":"v2","at":"2026-06-01T14:03:00Z","company":"Ámbar Sur","role":"Analyst","source":"Company careers page","url":"https://jobs.example/J5","decision":"skip","reason":"SQL and the other conditions match. Mandatory Python is undocumented."}
```

Here is the companion file `assessments/r-01.json` for both rows.

```json
{
  "schema_version":1,"run_id":"r-01","agent_id":"agent-1",
  "items":[
    {"id":"v1","filters":[{"criterion":"modality","outcome":"excluded","proof":"Three office days required. Remote work only."}]},
    {"id":"v2","filters":[{"criterion":"skills","outcome":"excluded","proof":"The listing requires report automation in Python."}],
      "near_match":{
        "met":[{"name":"SQL","proof":"Inventory project in the approved profile."}],
        "missing_required":[{"name":"Python","proof":"Required in the technical section. No evidence in the approved profile."}],
        "optional":["Tableau"]
      }
    }
  ]
}
```

- **Identity.** Use the clean official URL or company, ATS and job ID. Near matches always require a link. Record confirmed equivalents as clean URLs in `aliases` and `additional_job_ids` for the same ATS and company, up to 20 of each. Investigate ambiguous identities. A shared job title alone is insufficient.
- **Filters.** List 1–30 distinct criteria. Use stable IDs such as `salary`, `location`, `modality`, `contract`, `skills`, `experience`, `schedule`, `role`, `education` or a specific lower-case hyphenated ID. Each `proof` gives the fact and comparison in up to 300 characters. Omit preferences and allowed omissions. Use `excluded` for a proven failure, `unreported` for an omitted fact and `pending` for a fact to verify, such as a pay range crossing the minimum. A `skip` has at least one proven exclusion and may include outstanding checks for other criteria. A `review` contains only open checks. Never infer reasons from keywords.
- **Near matches.** Use `near_match` only for a verified, strong fit meeting all other conditions with `skills` as the sole exclusion. Check the listing's mandatory requirements against the approved profile. Include 1–25 documented skills and 1–25 undocumented mandatory skills with individual evidence. List up to 25 preferred skills in `optional`. Use consistent names up to 100 characters. Missing evidence does not establish inability. When a requirement is ambiguous use `review` and omit `near_match`. Never invent skills, edit the résumé to fill gaps, reserve, apply or notify for these openings.
- **Writing.** With the adapter pass new rows to `store.report({run, events, items, assessments}, revision)`. Direct connectors preserve full lists, append only and check the revision. Never repeat an ID, reopen runs, automatically classify history or interrupt submission. Email shifts never write jobs or assessments. All agents must also check recorded near matches and aliases before reservation. Resolve broken links between files before proceeding.
- **Private queries.** Only in the dashboard or on request. Read the current revision across authorized participants. With the local code use `node relay.mjs insights ../my-ledger 2026-06-01 2026-06-30`. Omit dates for all history. Without a terminal use the private connector and the rules below.

### Calculation for every agent

1. Use inclusive calendar days in the criteria time zone. Group by company, ATS and ID or canonical URL, including chained aliases. Take the last decision in the period, ignoring `found` and `duplicate`. Exclude jobs with an application record by period end. Then apply any requested agent filter. Analyze only identifiable `skip` and `review` decisions. Report unclassified decisions, unidentified observations and invalid files separately. Never guess reasons or reconstruct history.
2. For “Which jobs did I almost qualify for?” give company, role, link, reason and evidence from both lists for each `near_match`. For the radar group only `missing_required` by name, ignoring case and redundant spaces. Retain meaningful punctuation such as C++ and C#. Count distinct openings, rank by frequency and give verifiable examples.
3. For “Which criterion is limiting my search the most?” rank only `excluded`. Count each job once per criterion. Include dates, coverage, ties, figures, examples and ledger references. Report `unreported` and `pending` separately. Categories can overlap. Say when no exclusions are classified. Only in response to this query may you suggest an adjustment. Wait for approval and stay within existing limits. Stay silent by default, including when no jobs qualify.

### Historical compatibility · 1.3.1

The reader normalizes trailing slashes on older HTTPS listing paths in memory. Original files stay intact. New writes still require clean links.

An authorized private upgrade can link **reviewed labels** to explicit recorded reasons. Create only the missing companion file for a closed run with matching source identifiers and `"origin":"recorded_reason"` in its header. Rows contain only `id` and `filters`, for example `{"id":"v1","filters":[{"criterion":"modality","outcome":"excluded"}]}`. Evidence comes from the original `reason`. The agent ID identifies the original observer. Document the review separately in the changelog. No new text, aliases, skills or inferences are allowed. Leave ambiguous reasons and unidentified jobs unclassified. Never reopen a run, generate events or modify journal entries. The reader still works without these labels.
