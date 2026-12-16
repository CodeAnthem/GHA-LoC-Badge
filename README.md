![GHA LoC Badge — count source lines and publish an SVG badge from GitHub Actions](assets/branding/banner-github.webp)

[![Source LoC](/../images/loc.svg)](https://github.com/CodeAnthem/GHA-LoC-Badge/tree/images) [![Tests](https://github.com/CodeAnthem/GHA-LoC-Badge/actions/workflows/tests.yml/badge.svg)](https://github.com/CodeAnthem/GHA-LoC-Badge/actions/workflows/tests.yml) [![Dependency Audit](https://github.com/CodeAnthem/GHA-LoC-Badge/actions/workflows/dependency-audit.yml/badge.svg)](https://github.com/CodeAnthem/GHA-LoC-Badge/actions/workflows/dependency-audit.yml) [![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)](https://github.com/CodeAnthem/GHA-LoC-Badge) [![Node.js 24](https://img.shields.io/badge/node-24-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/) [![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg)](./LICENSE)

This action counts physical lines and writes an SVG in the workflow workspace. It publishes that file only when `badge_branch` is set.

Maintained fork of [shadowmoose/GHA-LoC-Badge](https://github.com/shadowmoose/GHA-LoC-Badge), MIT, copyright 2020 Mike.

## What it counts

- Counts physical lines in the files you select.
- An empty file is 0.
- A trailing newline does not add a line.
- Blank lines are ignored. A line of only spaces or tabs is blank. Set `ignore_blank_lines` to `false` to count them.
- Comments count.

## Usage

This is the workflow this repository runs. Set `badge` and `badge_branch`, and pass `GH_TOKEN` on that step. The token is the built-in job token. The action reads it from the environment and replaces that branch with the badge file only. Leave `badge_branch` empty when the SVG should stay in the workspace. In this repository the action step is `uses: ./`.

After the branch exists, the badge image is the same branch and file:

```markdown
[![Source LoC](/../images/loc.svg)](https://github.com/<owner>/<repo>/tree/images)
```

```yaml
name: Create loc badge

on:
  push:
    branches:
      - main
  workflow_dispatch:

permissions:
  contents: write

jobs:
  badge:
    runs-on: ubuntu-24.04
    steps:
      - name: Checkout
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v4.3.2
        with:
          persist-credentials: false

      - name: Count lines
        uses: CodeAnthem/GHA-LoC-Badge@c354818d358e76fc2f5baee946a2fd0c79c04ee0
        env:
          GH_TOKEN: ${{ github.token }}
        with:
          directory: src
          badge: loc.svg
          badge_label: Source LoC
          badge_branch: images
```

## Inputs

| Input | Default | Meaning |
| --- | --- | --- |
| `directory` | `./` | Directory to scan. |
| `badge` | `./badge.svg` | Output SVG path, including the extension. Parent directories are created. |
| `patterns` | `**` | Include patterns, separated by `\|`. Each piece is trimmed. Empty pieces are dropped. |
| `ignore` | `node_modules` | Exclude patterns, same pipe syntax, applied even when a file matched `patterns`. |
| `badge_label` | `Lines of Code` | Left side of the badge. |
| `badge_color` | `blue` | Message color. |
| `badge_style` | `classic` | `flat` or `classic`. |
| `badge_scale` | `1` | Integer scale. |
| `badge_labelcolor` | `555` | Label color. |
| `debug` | `false` | Log each counted file when `true`. |
| `ignore_blank_lines` | `true` | Skip blank lines. A line of spaces or tabs is blank. `false` counts those lines. |
| `badge_branch` | empty | Branch that receives the badge file. Empty skips publishing. |

## Outputs

| Output | Meaning |
| --- | --- |
| `total_lines` | Physical lines across counted files. |
| `counted_files` | Number of files included. |
| `elapsed_ms` | Scan time in milliseconds. |
| `output_path` | Absolute path of the SVG. |
| `output_dir` | Absolute path of the SVG's directory. |
| `ignored_files` | Number of matches excluded by `ignore`. |

## Contributing

Official contribution policy is in [CONTRIBUTING.md](CONTRIBUTING.md). Security reports are described in [SECURITY.md](SECURITY.md).

## Keep the Actions token off the default branch

`contents: write` can push to every branch that has no rule against it. This repository uses a ruleset on `main` that requires a pull request. Repository admins may bypass that ruleset. The `images` branch is outside it, so the Actions token can update `loc.svg` there and cannot push to `main`.

## Project structure

- `action.yml` is the metadata GitHub reads: inputs, outputs, and `dist/index.js` as the program to run.
- `src/` is the action source. This repository's badge counts that directory and everything inside it.
- `dist/index.js` is the committed bundle. Callers run this file. The Tests workflow rebuilds it while testing. Do not edit it by hand.
- `test/loc.test.js` holds the tests. The Tests workflow runs them with `npm test`.
- `.github/workflows/run-action.yml` runs the committed bundle the way a caller does and checks that a badge file was written. It does not publish that file.
- `.github/workflows/create-loc-badge.yml` counts `src` and sets `badge_branch` so the action publishes `loc.svg` to the `images` branch.
- `.github/workflows/dependency-audit.yml` audits npm dependencies on lockfile changes, a weekly schedule, and manual runs.
- `package.json` and `package-lock.json` pin the dependencies used to build and test.

## Dependencies

Node.js 24 runs the action. The npm packages are bundled into `dist/index.js`. Callers do not install them. The last two rows are GitHub actions used by this repository's workflows.

| Package | Version | Used for |
| --- | --- | --- |
| [`@actions/core`](https://www.npmjs.com/package/@actions/core) | 3.0.1 | Read inputs and write outputs. |
| [`badgen`](https://www.npmjs.com/package/badgen) | 3.3.2 | Draw the SVG. |
| [`glob`](https://www.npmjs.com/package/glob) | 14.0.6 | Find matching files. |
| [`@vercel/ncc`](https://www.npmjs.com/package/@vercel/ncc) | 0.45.0 | Build `dist/index.js`. Not part of the action callers run. |
| [`actions/checkout`](https://github.com/actions/checkout) | `3d3c42e5aac5ba805825da76410c181273ba90b1` | Check out the repository in the workflows. |
| [`actions/setup-node`](https://github.com/actions/setup-node) | `820762786026740c76f36085b0efc47a31fe5020` | Install Node.js 24 in CI workflows. |

### Dependency and security choices

- **`glob` 14.0.6** is the minimum verified fix for npm’s reported glob advisories (moderate). It resolves patched `minimatch` and `path-scurry` transitives.
- **`@actions/core` 3.0.1** (latest stable) keeps GitHub’s supported toolkit and pulls **`@actions/http-client` 4.0.1** with **`undici` 6.29.2**, clearing the busboy/undici/http-client advisories without downgrading http-client or adding overrides.
- Direct dependencies stay exact-pinned in `package.json`; `package-lock.json` pins the full install tree for `npm ci`.

**[Dependency Audit](https://github.com/CodeAnthem/GHA-LoC-Badge/actions/workflows/dependency-audit.yml)** runs on manifest or lockfile changes, weekly (Mondays 09:00 UTC), and on demand. It runs `npm ci --ignore-scripts` and **`npm audit --audit-level=moderate`**. The Tests workflow still runs the same audit after `npm ci` before bundle verification and tests.

GitHub [disables scheduled workflows after 60 days of repository inactivity](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule); re-enable them after activity returns, or rely on pushes and `workflow_dispatch`. **[Dependabot](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-alerts)** monitors advisories and can open update PRs between scheduled runs when enabled for the repository.

Run **`npm audit --audit-level=moderate`** locally after dependency changes.

## Development

Edit `src/`, then run `npm test`. `npm test` rebuilds `dist/index.js`. GitHub runs that committed bundle. It does not run `npm install` for the action. Do not edit `dist/` by hand.

## Support

If you find GHA LoC Badge useful, consider supporting its development.

<a href="https://www.paypal.com/donate/?hosted_button_id=EAZHGF2VX7RCS"><img src="assets/branding/support.svg" width="248" alt="Support my work"></a>

## License

MIT. See [LICENSE](./LICENSE).