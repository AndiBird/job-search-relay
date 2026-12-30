# Private dashboard · Job Search Relay 1.4

English · **[Leer en español](panel.md)**

> I want the private dashboard. Check whether you can safely access my computer and ledger. If authorized, install the approved version, verify a read and create a shortcut. Preserve routines and permissions. Show the latest real entry without publishing anything.

The optional dashboard runs on the computer where you open the browser. It uses Node.js 22+ and React. Keep the public code and private data separate. No extra cloud service is needed. The standalone HTML demo works offline.

## What you'll see

The dashboard is read-only. It has six tabs: **Overview**, **Jobs**, **Applications**, **Performance**, **Runs** and **Insights**. **Overview** shows the Found, Skipped, Needs review, Submitted, Interviews and Offers counts, the **My agents** list and **Recent activity**. Open a job to see the listing, the reason if it was skipped, and its history.

Depending on how you open it, you will see one of these:

1. **Demo.** Fictional data, labeled “Sample data”, to get to know the dashboard. The sample activity changes for 24 seconds.
2. **New ledger.** A ledger created with `node relay.mjs init ../my-ledger` has no activity yet. The dashboard shows the informational notice “Your ledger is ready, but the search hasn't started yet. When your assistant records the first search, you'll see activity here.” Lists show “No activity yet. Ask your assistant to search for jobs with Job Search Relay; what it records will appear here.” until your assistant records the search.
3. **Paused search.** If the owner pauses the search with `criteria.status = "paused"`, the dashboard shows “Search paused. Review your criteria before resuming.”
4. **Your search.** The real activity your agents saved in the local folder or the private repository.

If you open the address without the session key, you will see “Open the full private link from your terminal.” Use the full link printed in the terminal when the dashboard starts.

To ask your assistant to prepare the dashboard, use the message at the start of this guide.

> **[Fictional example]** Laura is looking for remote customer-support work from Colombia. She pastes the repository link into her assistant, receives three openings and later asks: “I want to see the private dashboard for my search.”

## Try it

Run these commands in a local projects folder with Git and Node.js installed.

```sh
git clone --branch v1.5.0 --depth 1 https://github.com/AndiBird/job-search-relay.git
cd job-search-relay
npm ci --ignore-scripts
npm run dashboard -- --demo --open
```

The sample activity changes for 24 seconds. Stop the server with Ctrl+C. In the absence of repository settings or options, `npm run dashboard` also starts the demo and prints a link. The `--open` option tries to open your browser.

**Language.** Both the dashboard and the offline page use your first supported browser language, with English as the fallback. Select **English** or **Español** in the header. The dashboard remembers the choice for that tab and session. Filters stay in place. Agent notes and private records keep their original wording. The offline page stores no preference. Pico uses a still image when your browser requests reduced motion.

**Upgrading from 1.3.** Review the guides before adopting them in your ledger. Version 1.4 changes how a search starts in chat. Keep existing data, schedules and permissions. Updating grants no account access.

**Upgrading from 1.1 or 1.2.** Try the demo in a new folder first. At a private revision with no critical operation in progress, merge the approved guides and version while retaining local instructions. The base format stays at 1.1. The optional `assessments/` folder can appear on first authorized write. Never initialize over, reclassify or rewrite records. Compare file IDs for criteria, coordination, schedules, résumé records, reconciliation, applications and journals before and after. Run `node relay.mjs check ../my-ledger` and verify counts and coverage with `node relay.mjs insights ../my-ledger` privately. Investigate branch changes if anything differs. To roll back retain assessments and all history, restore only previous instructions and version and reopen the previous code.

## On-demand insights

In **Insights**, pick inclusive decision dates in the ledger time zone. A custom range affects this tab only. Clearing dates resets to Today or All time. Expand each row for reasons, evidence, agent and reference. Several criteria may exclude the same job. Omitted facts and open checks are separate from definitive exclusions. Unclassified decisions appear separately.

**Skills in demand** counts distinct near matches per undocumented mandatory skill. Expand **Near matches** to compare documented, undocumented mandatory and preferred skills. In **Applications**, a confirmed next step lets you ask your agent to prepare. The dashboard never reads résumé files or messages. See [the calculation](actividad.en.md) and [preparation rules](registro.en.md).

## Connect a ledger

Start with the local private folder if your agents write on the same computer. It does not need the GitHub CLI or a token. The private GitHub connection is the advanced option.

**Local folder.** Use a path outside the public project when agents write to the same file system. A Git checkout only reflects changes already synced to it. Local mode never runs `git pull` or contacts GitHub.

```sh
npm run dashboard -- --dir ../my-ledger --open
```

**Private GitHub (advanced option).** Replace both placeholders. Get the numeric ID once from your authorized account with `gh api repos/owner/ledger --jq .id`. Confirm the owner, privacy, default branch `main` and ID. Use an independent, active private repository.

```sh
npm run dashboard -- --repo owner/ledger --id 123456 --open
```

Prefer a token scoped to read metadata and contents of this ledger only. Have a secret manager inject it into `JOB_RELAY_TOKEN`. Otherwise the dashboard checks your local GitHub CLI (`gh`) session, which may have broader access. The dashboard makes GET requests to GitHub and keeps that credential out of the browser. Never paste tokens in chat, URLs, files, shortcuts or command arguments. To avoid retyping the repository name and ID, set `JOB_RELAY_REPO` and `JOB_RELAY_REPO_ID` in your environment.

**Shortcut.** If requested, an assistant with desktop access can create a private launcher using the tested command, code folder and `--open`. On Windows target `npm.cmd` with arguments `run dashboard -- --repo owner/ledger --id 123456 --open` and set “Start in” to the project directory. Verify the destination and test it. Store only name and ID locally. The session URL changes at every start. Use a private user profile on a shared computer.

## Read the dashboard

- GitHub polling runs every 25 seconds during activity and every 90 seconds while idle. The first change may take one idle cycle. Errors or rate limits can delay updates. Local folders refresh every two seconds. Tabs share a read and polling stops when all tabs disconnect. A local event stream (SSE) delivers updates.
- **Connected** indicates communication with the ledger. The dashboard shows what agents wrote and when it last read the ledger. A signal older than five minutes is stale. The next shift is a declared schedule, with no guarantee from the provider. The dashboard itself never starts searches, reads mail or submits applications.
- **Found** counts recorded jobs including prior applications. Matching uses company, ATS and job ID or known URLs and aliases. Unclear identities limit deduplication. **Skipped** counts the latest `skip` decisions. **Needs review** includes `found`, `review` and `hold`. Open **Jobs** to see reasons and risks. An application takes precedence for the job's displayed status.
- **Today** uses the criteria time zone for first discovery, current decision or first milestone of each stage. Date-only historical records keep their calendar date. Applications are attributed to the submitting agent. Interviews and offers count once per application per stage. Reserved and uncertain submissions never count as confirmed. Counts overlap across stages.
- Open a job to see the listing, history and résumé used when available. With `private_verified: true` a `drive:ID` reference can link to Drive. Bare IDs require `"cv_archive_provider":"drive"` in `PROTOCOL_VERSION.json`. Drive controls access. External links leave the dashboard. Attachments are never downloaded automatically.

## Upgrading a 1.0 ledger

1. Check the last valid state and make sure no critical operation is in progress. Never initialize over a live ledger. Preserve records, criteria, schedules, documents and permissions.
2. Add `runs/`, `activity/` and `vacancies/` plus both language versions of the activity and panel guides. Merge instructions into the private guides, preserve customizations and pin the reviewed version. Agents must read the [activity format](actividad.en.md) each shift. Display older records without inventing events. Optional `reconciliation/legacy-applications.json` must contain an `entries` list of identifiable applications.
3. Verify agents, shifts and history. To roll back instrumentation, close the dashboard and revert only instructions and version changes. Preserve logs and later operational writes. Never roll back the entire branch.

**Privacy.** The server listens on a random port on `127.0.0.1`. Use the full printed link. Its temporary key is removed from the address bar and retained in the tab session. Keep the URL, terminal, real screenshots and dashboard screen private. Avoid tunnels, port forwarding, public hosting and untrusted extensions. Ctrl+C expires the session. The server cache is in memory. GitHub, the browser and the OS have their own controls and logs.

**Missing data.** Check that you left Demo mode, agents read the approved version and their latest commit is available. Verify the path, ID, credentials, JSON files and connectivity. Revoked access or a privacy change can block the view. Temporary interruptions mark the previous result as stale. Never make a ledger public to fix read access.
