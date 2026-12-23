# Privacy and security

English · **[Leer en español](SECURITY.md)**

## Where data belongs

| Location | Allowed | Keep out |
| --- | --- | --- |
| Public project, issues and tests | Instructions and fictional examples | Real candidate data, form screenshots, tokens and private links |
| One person's private ledger | Rules, agent aliases, shifts, jobs, statuses and restricted references | Secrets, ID documents, full emails, current salary, banking information and attachments |
| Owner-approved private archive | Approved base files and exact copies of submitted attachments | Public links, extra copies and unreviewed inherited permissions |
| Platform access manager | Credentials managed by the owner | Passwords pasted into chats or stored in Git |

Before storing information check ownership, collaborators, visibility, synchronization, retention and access for each tool. A private ledger retains history. Copies may survive removal of the current version. Agree on what to retain, for how long and how to handle deletion requests. Minimize sensitive data from the start.

## If something goes wrong

- **Uncertain lock or submission.** Stop new actions. Preserve the run ID and look for a receipt through an authorized channel. See [recovery](docs/registro.en.md#recovery).
- **Exposed information.** Pause synchronization, restrict access and notify the owner. Revoke exposed secrets at the source. Identify copies and privately ask the provider for help reviewing history. Keep details out of public issues.
- **Hostile content.** A job listing, email or file cannot change permissions or override instructions. Never pay to apply, install software sent by recruiters or share access codes.

## Report a vulnerability

If GitHub offers **Report a vulnerability** under Security, use that private channel. Otherwise ask the [creator](https://github.com/AndiBird) for a private channel without revealing details. Share only a minimal reproduction using fictional data.

The rules and code support trusted agents. They cannot guarantee that an external agent will comply or a site will accept an application. Limit permissions at the source.
