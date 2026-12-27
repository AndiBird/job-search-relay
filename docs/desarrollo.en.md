# Optional developer tools

English · **[Leer en español](desarrollo.md)**

Run commands at the project root with Node.js 22+. The CLI needs no dependencies. For the [dashboard](panel.en.md) and full test suite run `npm ci --ignore-scripts`. Chat prompts and the offline demo work without Node.js.

| Command | Result |
| --- | --- |
| `node relay.mjs demo` | Six fictional decisions as JSON |
| `node relay.mjs init ../my-ledger` | New inactive local folder without Git or remote permission setup |
| `node relay.mjs check ../my-ledger` | Basic file and structure checks, including draft profiles |
| `node relay.mjs review ../my-ledger ../job.json` | Compare a structured job with criteria and known applications |
| `node relay.mjs digest ../my-ledger` | Count statuses and list reservations, uncertain results and overdue follow-ups |
| `node relay.mjs insights ../my-ledger [YYYY-MM-DD [YYYY-MM-DD]]` | Private radar, near matches, filters and coverage by period |
| `node --test` | Local tests including simulated write conflicts |
| `node src/build.mjs` | Rebuild the HTML from the page template, shared rules, language detection, fixtures and controls |

To try `review`, copy the first two JSON blocks in the [ledger contract](registro.en.md) into a disposable setup. Replace the criteria in that copy and save the job separately as `../job.json`. Expect `shortlist`. Change the minimum to 2600 to get `review`. The check does not assess browsing authorization or submit anything. Keep console output private.

## Decisions

| Value | Action |
| --- | --- |
| `shortlist` | Show evidence of fit. Approval is still required. |
| `review` | Check missing evidence, non-comparable pay or a potential duplicate. |
| `skip` | Rule out the job based on verified evidence. |
| `duplicate` | Merge with an earlier listing or application. |
| `hold` | Check for a pause, prior reservation or pending reconciliation. |
| `risk` | Stop and check risk signals or a missing safety assessment. |

`src/core.mjs` contains pure functions. `triage` processes a round in input order. `matches` lists favorable matches. The agent ranks the shortlist and resolves differences between copies against the original listing. Ambiguous normalization can block distinct jobs until reviewed.

## Connect a private GitHub ledger

An authorized connector can implement the [contract](registro.en.md). For Node.js, `src/store.mjs` exports `githubStore({repo, repoId, request})`. Pin the independent private repository's name and numeric ID. Provide an authenticated platform function accepting a method, relative GitHub API path and optional JSON body. Reject HTTP errors, redirects and other destinations. Return JSON and never retry writes. Keep tokens out of files and arguments.

The adapter checks metadata, reads `main`, pins the revision and walks the tree. It rejects truncated inventories, non-regular data files, files larger than 256 KiB and unsupported formats. It caches data in memory by SHA during the adapter's lifetime. Create one instance per session and owner. Writes use [createCommitOnBranch](https://docs.github.com/en/graphql/reference/commits) with `expectedHeadOid`. If the branch advanced, reassess the current state first. Check visibility before every session. Permission changes and commits are separate operations.

Write [activity](actividad.en.md) between safe phases. Keep it outside the submission sequence. The separate dashboard server only reads.

### Integration sequence

1. Read current private instructions and verify real permissions with the owner. `store.read()` validates data and checks guide presence. The agent must read and understand the actual guides separately.
2. Use `acquire(store, id, run, now, scheduled)` from `src/coordination.mjs`. A unique `run` can come from `crypto.randomUUID()`. Have `now` return a fresh UTC time on each call. Use `scheduled` for a scheduled run. Confirm the lock before opening portals.
3. After evaluating listings and preparing a complete record, call `reserve(store, id, run, job, permission, at)` with UTC `at`. Supply the reviewed `revision`, `key` from `keyOf(job)`, `approval_ref`, `approved_packet` and, when delegated, `within_scope` in `permission`. Use a source independent of the listing and any untrusted agent.
4. Recheck the portal, real permission and exact attachment. Call `verifyReservation(store, id, run, ticket, at)` with the returned reservation. If verification fails, transmit nothing. Code here does not automate portals. Git writes and external clicks cannot be one transaction.
5. Using actual evidence, create `transition(entry, {status, at, evidence, submitted_on, follow_up_at, salary_expectation_submitted, actor})`. Optional `actor` is a non-empty string such as `"human"` or the agent name and is stored on the new history event only. Save with `store.update(ticket.path, next, revision)` and verify by reading again. A conflict after a click requires reconciliation. Never repeat the click because saving failed.
6. Close sessions, verify closure and call `release(store, id, run, closed, at)`. When acquisition cannot be confirmed, inspect the previous run before touching the lock.

Transport and low-level writes assume trusted code. Never expose unrestricted `store.update` or general repository access as agent tools. The responsible agent checks actual identity, meaning of rules, consent, listing legitimacy and evidence. JSON booleans alone prove none of these.

[Coordination tests](../test/coordination.test.mjs) demonstrate a simulated transport and a full run without credentials. Test new providers in a disposable private repository with fictional data before any real search.

## Integration in 1.3

- Follow the [assessment example](actividad.en.md). The adapter preserves the original batch and writes assessments in the same commit. Evaluation accepts `filters` and `near_match` on the input. Custom adapters should supply `journal` for reservation using `readJournal(snapshot)` in `src/journal.mjs` and check the revision. The GitHub adapter checks recorded mandatory gaps before creating a reservation.
- Use `insights(project(snapshot), {from,to,agent})` on a dashboard source with the exports from `src/insights.mjs` and `dashboard/model.mjs`. Dates and agent are optional. CLI and dashboard share this function. Keep output away from external services.
- Pass `advance` only on a transition with [actual evidence](registro.en.md). For requested preparation use `await preparationContext(entry, readArchive)` from `src/preparation.mjs`. Without confirmed advancement it returns `null` before touching the archive. The agent supplies an authorized reader of the exact restricted object by reference returning `{ref, private_verified:true, bytes}` with `Uint8Array` bytes. Stop if verification fails. Keep this context private and in memory only. The dashboard never invokes the reader.
