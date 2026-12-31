**English**　·　**[Leer en español →](README.es.md)**

# Job Search Relay

<img align="right" src="docs/pico.webp" width="92" height="92" alt="Pico, the Job Search Relay mascot">

**Let your AI agents sort through job listings. Spend your time on the ones worth applying for.**

See what each agent found, why it skipped a job and where every application stands. One private dashboard runs on your computer.

**[Start in chat, nothing to install](#1-start-in-chat-nothing-to-install)** · [See the demo](#2-see-the-demo) · [Optional local dashboard](#3-optional-local-dashboard) · [Give beta feedback](https://github.com/AndiBird/job-search-relay/issues/new?template=beta.yml) · [Changelog](CHANGELOG.md)

Created by **[Andrés Mauricio Pájaro Solano · @AndiBird](https://github.com/AndiBird)**. Licensed under [Apache-2.0](LICENSE).

## Start here

### 1. Start in chat, nothing to install

**Send [this repository link](https://github.com/AndiBird/job-search-relay) to your assistant.** It asks about the work you want, your location and your deal breakers, skipping what it already knows. It can start without a résumé or installation.

You can also copy this message to make the request explicit.

```text
Read https://github.com/AndiBird/job-search-relay/blob/main/SKILL.md
Find me a job. Ask only what's needed and start searching right away.
Ask once for permission to sign in with my existing accounts and
ask me before creating each account. Send me up to three verified openings.
Do not submit applications, contact anyone or publish data.
```

Your assistant will ask what work you are looking for and where you can work, then send you up to three verified openings. To search for openings, your assistant needs to open links and browse the web. If it can only read text, you can paste listings for it to analyze, but it will not search for you. If it cannot open links, attach [SKILL.md](SKILL.md) or paste its contents. You can use Dots, Grok Bot, Muse AI or another assistant. Site access depends on your tools, permissions and the site's rules. There is no official integration with those providers.

**One sign-in decision can cover the search.** Your assistant can choose sites and sign in within the limits you set. For each new account it will explain the opportunity, required data and visibility, then wait for your approval while checking other sources. Enter passwords and verification codes only on the official site. Applications require separate permission.

[More prompts for your assistant](docs/conversaciones.en.md) · [Try the fictional listings](SKILL.md#2-demo-only-on-request)

**Two decisions from the dashboard demo**

> **Nube Norte · Product Analyst · Skipped**<br>
> The job pays up to USD 1,800 a month. Your minimum is USD 2,400.<br>
> **Marea Labs · Business Analyst · Needs review**<br>
> The listing mentions full-time hours but leaves out the contract type. Confirm it before applying.

These dashboard examples are fictional.

### 2. See the demo

Open the [interactive demo](https://andibird.github.io/job-search-relay/). It runs in the browser and uses only sample data. Raise the monthly minimum from USD 2,000 to USD 2,600. Lumen Sur now needs a salary check. Select **Start** to copy a prompt for your assistant.

On a phone, use the interactive demo above. To use the demo offline on a computer, [download Job-Search-Relay.html](https://github.com/AndiBird/job-search-relay/raw/refs/heads/main/Job-Search-Relay.html), then open the saved file from your downloads folder, for example with a double click. If the browser shows the page source instead of the demo, save the file and open that saved copy. The offline file works without a network connection.

### 3. Optional local dashboard

The dashboard is optional. Your assistant offers it after the first results if it is useful. It shows what each agent found, why it skipped a job and where every application stands. It needs [Node.js](https://nodejs.org/) 22 or later and Git.

To have your assistant prepare it, ask: “I want the private dashboard.” The [dashboard guide](docs/panel.en.md) explains what you will see and how to connect your ledger.

## Follow the search in English or Spanish

[![Job Search Relay dashboard on a local computer. Vera is looking for remote jobs, Atlas is available and one application reached an interview. All data is fictional.](docs/panel.en.webp)](docs/panel.en.md)

**Try the dashboard** with [Node.js](https://nodejs.org/) 22 or later and Git. This starts a 24-second simulation with fictional data.

```sh
git clone --depth 1 https://github.com/AndiBird/job-search-relay.git
cd job-search-relay
npm ci --ignore-scripts
npm run dashboard -- --demo --open
```

Choose **English** or **Español** in the header. The dashboard and offline demo start in the first supported browser language and fall back to English. The dashboard reads updates agents save to a separate local folder or private GitHub repository. You can close it while agents work. [Connect a private ledger](docs/panel.en.md) · [How agents report activity](docs/actividad.en.md).

Open **Insights** to see which filters ruled out the most jobs and which mandatory skills came up repeatedly. Select a date range and expand any row for evidence. In the demo, two jobs require Python after the second assessment. You can also ask any participating agent privately. Agents offer interview preparation only after verified progress, using the exact résumé sent.

## Decide what to delegate

| Ask for | Your agent’s next step |
| --- | --- |
| Research | Verify openings, flag missing information and return a shortlist. |
| Application prep | Draft résumé changes using facts you can back up. Wait for approval of the recipient and materials. |
| Delegated applications | Check your explicit limits on sites, roles, files, daily volume and expiry before each submission. |
| Follow-up | Check relevant messages if authorized. Sending replies and booking meetings each require separate permission. |

One agent is enough. Multiple agents share a private ledger, take turns on job sites and reserve each opening before applying. If a submission is uncertain, they must look for a receipt before any retry. The project itself never sends an application. When several agents, or you, record changes to the same application, each history event can carry an optional `actor` naming who recorded it, such as `"human"` or the agent name. See the [ledger contract](docs/registro.en.md).

**Keep your search private.** Never put résumés, real criteria, applications, credentials or private links in this public project, forks, issues or pull requests.

## Help test the beta

Try one task and [tell Andrés where you got stuck](https://github.com/AndiBird/job-search-relay/issues/new?template=beta.yml). You can also leave two lines in [this discussion](https://github.com/AndiBird/job-search-relay/discussions/6): whether it worked, which agent you used and if you got stuck on a step. Use only fictional examples. For sensitive issues, use the [private reporting instructions](SECURITY.en.md).

## For agents and developers

**For assistants receiving this link**, follow [SKILL.md](SKILL.md) or [SKILL.es.md](SKILL.es.md) in the person's language, and [AGENTS.md](AGENTS.md). Ask only for missing essentials in one short message. Search as soon as you know the role and location. Choose relevant sites and use authorized accounts from the first round. Ask before creating each account. Run the demo only on request.

- Read the [agent guide](SKILL.md), [ledger contract](docs/registro.en.md) and [developer guide](docs/desarrollo.en.md).
- Run `node relay.mjs demo` without installing packages. `node relay.mjs init ../my-ledger` creates an inactive private starter outside the project. Check access before adding data.
- See [contributing](CONTRIBUTING.en.md) and the [changelog](CHANGELOG.md).

### Install in a compatible agent

Pasting the repository link in chat does not install anything. These commands are only for people who want the guide installed in a compatible agent. Job Search Relay is open source under the [Apache License 2.0](LICENSE). Keep [LICENSE](LICENSE) and [NOTICE](NOTICE) with any installed copy.

**skills CLI.** This copies the repository, including `SKILL.md`, `SKILL.es.md`, `LICENSE`, and `NOTICE`.

```sh
npx skills add AndiBird/job-search-relay
```

**OpenClaw, from Git.** Installations from Git expect `SKILL.md` at the root of the source, which is where this repository keeps it. This copies the repository, including `SKILL.md`, `SKILL.es.md`, `LICENSE`, and `NOTICE`.

```sh
openclaw skills install git:AndiBird/job-search-relay@main
```

**Hermes Agent.** Pass the raw Markdown URL of `SKILL.md` to Hermes: [https://raw.githubusercontent.com/AndiBird/job-search-relay/main/SKILL.md](https://raw.githubusercontent.com/AndiBird/job-search-relay/main/SKILL.md). Hermes installs only `SKILL.md` as a single file. It does not copy `LICENSE`, `NOTICE`, or `SKILL.es.md`. Keep the attribution header, and keep [LICENSE](LICENSE) and [NOTICE](NOTICE) from this repository if you distribute copies. Hermes Agent 0.19.0, the release on PyPI, rejects this URL in its install scan because the guide mentions `AGENTS.md`. Starting with Hermes 1.0, the scanner only notes that mention as informational. A full install with Hermes 1.x has not been tested yet. With 0.19.0, start in chat with no install, or use `npx skills` or OpenClaw above.

**Claude Code.** The repository includes a plugin manifest, [`.claude-plugin/plugin.json`](.claude-plugin/plugin.json), and keeps `SKILL.md` at the root as the single skill source, next to `SKILL.es.md`, `LICENSE` and `NOTICE`. There is no separate `skills/` folder.

After installing, check that the copy still includes [LICENSE](LICENSE) and [NOTICE](NOTICE). If it does not, keep both files from this repository next to the installed guide.

## License

This project is open source under the [Apache License 2.0](LICENSE). Keep [NOTICE](NOTICE) with copies and identify modifications.
