# Contributing

English · **[Leer en español](CONTRIBUTING.md)**

Usability reports, tests using fictional data, translations and accessibility improvements are welcome. Share expected and actual results and a minimal example in [beta feedback](https://github.com/AndiBird/job-search-relay/issues/new?template=beta.yml). Use [private reporting](SECURITY.en.md) for privacy issues.

Before contributing code or content, agree with the creator on the rights needed for inclusion and potential commercial licensing. The public license is noncommercial and the creator can make separate agreements. Include third-party materials only with sufficient permission. Obtain authorization before contributing anything belonging to your employer.

1. Use a clean copy, fictional data and `.example` domains.
2. Add a test reproducing the case. Update affected instructions, descriptions in both languages and [CHANGELOG.md](CHANGELOG.md).
3. For offline demo changes edit `src/` or `examples/` and run `node src/build.mjs`. Install dependencies with `npm ci --ignore-scripts` and run `node --test`.
4. Identify and date your changes. Preserve [LICENSE](LICENSE) and [NOTICE](NOTICE). Keep personal names, private paths, credentials, personal files, tracking dependencies and automatic permissions out of examples.

Document the review process and compatibility of changes to permissions or formats. A pull request grants no commercial rights.
