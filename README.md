![GHA LoC Badge — count source lines and publish an SVG badge from GitHub Actions](assets/branding/banner-github.webp)

[![Source LoC](/../images/loc.svg)](https://github.com/CodeAnthem/GHA-LoC-Badge/tree/images) [![Tests](https://github.com/CodeAnthem/GHA-LoC-Badge/actions/workflows/tests.yml/badge.svg)](https://github.com/CodeAnthem/GHA-LoC-Badge/actions/workflows/tests.yml) [![Dependency Audit](https://github.com/CodeAnthem/GHA-LoC-Badge/actions/workflows/dependency-audit.yml/badge.svg)](https://github.com/CodeAnthem/GHA-LoC-Badge/actions/workflows/dependency-audit.yml) [![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)](https://github.com/CodeAnthem/GHA-LoC-Badge) [![Node.js 24](https://img.shields.io/badge/node-24-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/) [![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg)](./LICENSE)

**Code Anthem — Lines of Code Badge** is a focused GitHub Action: count **physical lines**, render an SVG badge, and optionally publish it to a dedicated branch. The design favors **simplicity**, a **stable** input and output contract, **security-minded** defaults, and a **small set of carefully selected** runtime dependencies bundled for callers.

## Features

- **Physical line counts** with sensible defaults: trailing newlines do not add a line; blank lines can be included or skipped.
- **Flexible globs** via pipe-separated `patterns` and `ignore` (`.git` is always excluded).
- **Customizable badge** label, colors, style (`flat` / `classic`), and scale.
- **Optional publishing** to a branch you name (`badge_branch`); publishing **replaces the entire contents of that branch** with the badge file only.
- **Workflow outputs** for totals, timing, paths, and ignored match counts.
- **Runs on Node.js 24** with a committed bundle—callers do not `npm install` at runtime.

## Quick start

Check out the repo, count everything under `./`, and write `./badge.svg` in the workspace:

```yaml
- name: Checkout
  uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v4.3.2
  with:
    persist-credentials: false

- name: Lines of code badge
  uses: CodeAnthem/GHA-LoC-Badge@v2
  with:
    directory: .
    badge: badge.svg
```

Link a badge published on another branch (same branch and path):

```markdown
[![Source LoC](/../images/loc.svg)](https://github.com/<owner>/<repo>/tree/images)
```

## Version references

Dependency versions and the action bundle are recorded in `package.json`, `package-lock.json`, and [CHANGELOG.md](CHANGELOG.md).

| Reference | When to use |
| --- | --- |
| `CodeAnthem/GHA-LoC-Badge@v2` | Recommended — receives compatible 2.x updates |
| `CodeAnthem/GHA-LoC-Badge@v2.0.1` | Pin to the 2.0.1 release |
| `CodeAnthem/GHA-LoC-Badge@<full-commit-sha>` | Maximum reproducibility (use the commit SHA for the tag you trust) |

## Publishing workflow

Grant `contents: write` on the **job** that publishes. Pass `GH_TOKEN` only on the action step that sets `badge_branch`. When publishing runs, the target branch is **replaced wholesale**—only the badge file remains on that branch.

```yaml
name: Lines of code badge

on:
  push:
    branches:
      - main
  workflow_dispatch:

jobs:
  badge:
    runs-on: ubuntu-24.04
    permissions:
      contents: write
    steps:
      - name: Checkout
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v4.3.2
        with:
          persist-credentials: false

      - name: Count and publish badge
        uses: CodeAnthem/GHA-LoC-Badge@v2
        env:
          GH_TOKEN: ${{ github.token }}
        with:
          directory: src
          badge: loc.svg
          badge_label: Source LoC
          badge_branch: images
```

Workflow-level `permissions` apply to every job in the workflow; job-level `permissions` narrow access for that job only. Steps that only count and write the SVG in the workspace do not need `GH_TOKEN` or `contents: write`.

## What it counts

- Counts **physical lines** in matched files.
- An empty file is **0** lines.
- A final line without a trailing newline still counts as one line; a trailing newline does **not** add an extra line.
- By default, **blank lines are ignored** (only spaces or tabs). Set `ignore_blank_lines` to `false` to count them.
- **Comments count** like any other line.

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

## Security & Reliability

The action stays small and predictable: carefully selected dependencies, pinned builds, automated checks, and conservative workflow permissions.

- **Minimal dependencies** — A few npm packages are bundled into `dist/index.js`; manifests and lockfiles in this repo show exactly what is built and tested.
- **Reproducible builds** — `npm run verify:bundle` rebuilds the bundle and fails if `dist/` drifts from source; releases ship the committed bundle callers execute.
- **Automated dependency audits** — The [Dependency Audit](https://github.com/CodeAnthem/GHA-LoC-Badge/actions/workflows/dependency-audit.yml) workflow runs `npm ci --ignore-scripts` and `npm audit --audit-level=moderate` on lockfile changes, weekly, and on demand. Tests also audit after install.
- **Dependabot** — [Dependabot alerts](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-alerts) can monitor advisories between scheduled runs when enabled for the repository. Scheduled workflows may [pause after prolonged inactivity](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule); pushes and manual runs still apply.
- **Tested releases** — CI runs bundle verification and the Node test suite on changes to source, tests, `dist/`, and action metadata. Prefer tagged releases or full SHAs over floating branches.
- **Least privilege** — Set workflow or job `permissions` to the minimum each job needs. Grant `contents: write` on the publishing **job**; pass `GH_TOKEN` only on the action **step** that sets `badge_branch`. Use `persist-credentials: false` on checkout when the job does not need git credentials.

Publishing never targets the repository default branch or the currently checked-out branch (`badge_branch` is validated). Token values are redacted from error output where the action reports failures.

## Token and branch safety

`contents: write` allows pushes to branches without protection. Protect your default branch with rules, use a dedicated `badge_branch` (for example `images`), and scope write permission to the publishing job only.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Security reports: [SECURITY.md](SECURITY.md).

## Development

Source lives in `src/`; `npm test` rebuilds `dist/index.js` and runs tests. Do not edit `dist/` by hand. See [CHANGELOG.md](CHANGELOG.md) for release notes.

## Support

If you find GHA LoC Badge useful, consider supporting its development.

<a href="https://www.paypal.com/donate/?hosted_button_id=EAZHGF2VX7RCS"><img src="assets/branding/support.svg" width="248" alt="Support my work"></a>

## License

MIT. See [LICENSE](./LICENSE).

This project continues work originally published as [shadowmoose/GHA-LoC-Badge](https://github.com/shadowmoose/GHA-LoC-Badge). Copyright (c) 2020 Mike. The full license text and notices are in [LICENSE](./LICENSE).