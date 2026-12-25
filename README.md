**English**　·　**[Leer en español →](README.es.md)**

# Job Search Relay

<img align="right" src="docs/pico.webp" width="92" height="92" alt="Pico, the Job Search Relay mascot">

**Let your AI agents sort through job listings. Spend your time on the ones worth applying for.**

See what each agent found, why it skipped a job and where every application stands. One private dashboard runs on your computer.

**[Try the private dashboard](docs/panel.en.md)** · [Download the offline demo](https://github.com/AndiBird/job-search-relay/raw/refs/heads/main/Job-Search-Relay.html) · [Give beta feedback](https://github.com/AndiBird/job-search-relay/issues/new?template=beta.yml)

Created by **[Andrés Mauricio Pájaro Solano · @AndiBird](https://github.com/AndiBird)**. Free for personal use with attribution. You keep your entire salary.

## Start in your usual AI chat

**Send [this repository link](https://github.com/AndiBird/job-search-relay) to your assistant.** It asks about the work you want, your location and your deal breakers, skipping what it already knows. It can start without a résumé or installation.

**For assistants receiving this link**, follow [SKILL.md](SKILL.md) or [SKILL.es.md](SKILL.es.md) in the person's language. Ask only for missing essentials in one short message. Search as soon as you know the role and location. Choose relevant sites and use authorized accounts from the first round. Ask before creating each account. Run the demo only on request.

You can also copy this message to make the request explicit.

```text
Read https://github.com/AndiBird/job-search-relay/blob/main/SKILL.md
Find me a job. Ask only what's needed and start searching right away.
Ask once for permission to sign in with my existing accounts and
ask me before creating each account. Send me up to three verified openings.
Do not submit applications, contact anyone or publish data.
```

If your assistant cannot open links, attach [SKILL.md](SKILL.md) or paste its contents. You can use Dots, Grok Bot, Muse AI or another assistant. Site access depends on your tools, permissions and the site's rules. There is no official integration with those providers.

**One sign-in decision can cover the search.** Your assistant can choose sites and sign in within the limits you set. For each new account it will explain the opportunity, required data and visibility, then wait for your approval while checking other sources. Enter passwords and verification codes only on the official site. Applications require separate permission.

[More prompts for your assistant](docs/conversaciones.en.md) · [Try the six fictional listings](SKILL.md#2-demo-only-on-request)

**Two decisions from the dashboard demo**

> **Nube Norte · Product Analyst · Skipped**<br>
> The job pays up to $1,800 a month. Your minimum is $2,400.<br>
> **Marea Labs · Business Analyst · Needs review**<br>
> The listing mentions full-time hours but leaves out the contract type. Confirm it before applying.

These dashboard examples are fictional.

## Follow the search in English or Spanish

[![Job Search Relay v1.2 on a local computer. Vera is looking for remote jobs, Atlas is available and one application reached an interview. All data is fictional.](docs/panel.en.webp)](docs/panel.en.md)

**Try the dashboard** with [Node.js](https://nodejs.org/) 22 or later and Git. This starts a 24-second simulation with fictional data.

```sh
git clone --branch v1.4.0 --depth 1 https://github.com/AndiBird/job-search-relay.git
cd job-search-relay
npm ci --ignore-scripts
npm run dashboard -- --demo --open
```

Choose **English** or **Español** in the header. The dashboard and offline demo start in the first supported browser language and fall back to English. The dashboard reads updates agents save to a separate local folder or private GitHub repository. You can close it while agents work. [Connect a private ledger](docs/panel.en.md) · [How agents report activity](docs/actividad.en.md).

Open **Insights** to see which filters ruled out the most jobs and which mandatory skills came up repeatedly. Select a date range and expand any row for evidence. In the demo, two jobs require Python after the second assessment. You can also ask any participating agent privately. Agents offer interview preparation only after verified progress, using the exact résumé sent.

**Prefer a quick experiment?** Save [Job-Search-Relay.html](https://github.com/AndiBird/job-search-relay/raw/refs/heads/main/Job-Search-Relay.html) and open it in a browser. Raise the monthly minimum from USD 2,000 to 2,600. Lumen Sur now needs a salary check. Select **Start** to copy a prompt. This standalone page works offline and uses only sample data.

## Decide what to delegate

| Ask for | Your agent’s next step |
| --- | --- |
| Research | Verify openings, flag missing information and return a shortlist. |
| Application prep | Draft résumé changes using facts you can back up. Wait for approval of the recipient and materials. |
| Delegated applications | Check your explicit limits on sites, roles, files, daily volume and expiry before each submission. |
| Follow-up | Check relevant messages if authorized. Sending replies and booking meetings each require separate permission. |

One agent is enough. Multiple agents share a private ledger, take turns on job sites and reserve each opening before applying. If a submission is uncertain, they must look for a receipt before any retry. The project itself never sends an application.

**Keep your search private.** Never put résumés, real criteria, applications, credentials or private links in this public project, forks, issues or pull requests.

## Help test the beta

Try one task and [tell Andrés where you got stuck](https://github.com/AndiBird/job-search-relay/issues/new?template=beta.yml). Use only fictional examples. For sensitive issues, use the [private reporting instructions](SECURITY.en.md).

## For agents and developers

- Read the [agent guide](SKILL.md), [ledger contract](docs/registro.en.md) and [developer guide](docs/desarrollo.en.md).
- Run `node relay.mjs demo` without installing packages. `node relay.mjs init ../my-ledger` creates an inactive private starter outside the project. Check access before adding data.
- See [contributing](CONTRIBUTING.en.md) and the [changelog](CHANGELOG.md).

## License

Source available under a [custom noncommercial license](LICENSE). Keep the [credit and notices](NOTICE) and identify modifications. Commercial use requires prior signed permission from the creator and payment of an agreed commission. Income from work you find is exempt. [Request commercial rights](COMMERCIAL.md#english).
