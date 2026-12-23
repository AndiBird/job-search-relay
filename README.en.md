# Job Search Relay

**Give your existing assistant one link. Get a short list of verified openings, the evidence behind each match and the next decision that needs you.**

[Español](README.md) · [Agent guide](SKILL.md) · [Offline demo](Job-Search-Relay.html) · [Commercial terms](COMMERCIAL.md)

Created by **[Andrés Mauricio Pájaro Solano · @AndiBird](https://github.com/AndiBird)**. Free for personal use. Your salary stays yours.

## New in v1.1 · Private live dashboard

See what your assistants are doing, why they skipped an opening, and how each application progressed. The optional Spanish-language dashboard runs on your computer. It reads an external local directory or a private GitHub ledger. Agents report their work in the ledger. A connected dashboard does not start jobs or grant permissions.

![Local dashboard showing two assistants, skipped openings and an interview. Fictional data.](docs/panel.webp)

From the project directory with Node.js 22 or later, run `npm ci --ignore-scripts` and `npm run dashboard -- --demo --open` to see fictional data. Replace `--demo` with `--dir ../my-ledger` for local data or `--repo owner/private-ledger --id 123456` with a read-only credential in `JOB_RELAY_TOKEN` or an authorized GitHub CLI session. See the [setup guide](docs/panel.md) and [agent event format](docs/actividad.md).

## Paste this into your usual chat

```text
Read SKILL.md at https://github.com/AndiBird/job-search-relay
Follow the guide in English. Run its six fictional examples first and tell
me which steps you can actually perform here. Then ask only for missing
criteria and help me find up to three verified openings privately.
Do not apply, contact anyone or publish information.
```

If your assistant cannot open links, attach [SKILL.md](SKILL.md) or paste its contents. The guide is written in Spanish and instructs the assistant to respond in your language. No new assistant or installation is needed. Dots, Grok Bot and Muse AI are examples of assistants. Available tools and account permissions vary. This project has no official integration with those providers.

**Keep your search private.** Never put your résumé, applications, actual criteria, private links or credentials into this public project, its forks, issues or pull requests.

## Try it without sharing personal information

Download [Job-Search-Relay.html](Job-Search-Relay.html) and open it in a modern browser. Select **EN**. Raise the minimum gross monthly base from USD 2,000 to 2,600. The best opportunity now needs a salary check because part of its range falls below the minimum. Try allowing undisclosed pay or removing the on-call restriction. **Start** gives you a message to copy. The demo works offline with fictional data.

## Choose your level of involvement

| Mode | What your assistant can do when authorized |
| --- | --- |
| Research | Check primary sources and return a short list with evidence, missing facts and deadlines. |
| Review | Draft changes to your résumé and answers. Wait for your approval of the recipient, application and final materials before sharing personal information. |
| Delegated | Submit within explicit limits on scope, channels, versions, volume and expiration, only when tools and safeguards support it. |
| Follow-up | With separate permission, check relevant messages and track confirmed changes. Sending messages and scheduling meetings require their own permission. |

One assistant is enough. For multiple assistants, use one private ledger. A shared lock coordinates access to job sites. A separate exclusive reservation identifies each opening, even when another board republishes it. If the site goes silent after submission, the assistant must check for a receipt and must not retry.

## Optional developer tools

From the root with Node.js 22 or later, run `node relay.mjs demo` without packages. Run `node --test` after installing the dashboard dependencies. `node relay.mjs init ../my-ledger` creates an inactive local starter directory outside this project. Verify access and privacy before adding information.

The optional code reviews structured evidence and coordinates private state. Discovery, document editing, authorizations and scheduling depend on the assistant. The code never submits applications. See the [ledger contract](docs/registro.md), [developer notes](docs/desarrollo.md) and [privacy guide](SECURITY.md) in Spanish.

## License

Source available under a [custom noncommercial license](LICENSE). Preserve [attribution](NOTICE) and identify modifications. Commercial exploitation requires the creator’s signed permission in advance and payment of an agreed commission. Personal employment income is exempt. [Request commercial rights](COMMERCIAL.md).
