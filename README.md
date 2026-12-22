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

## Install

Use the action in a GitHub Actions workflow on a runner that supports Node.js 24 actions. Checkout is required before counting repository files. The examples assume you supply a reviewed checkout step appropriate to your repository (including private-repository authentication where needed); checkout is not performed by this action. The default is to count all matching files in `./`, skip blank lines, and write `./badge.svg` without publishing to a branch. This workflow-step fragment counts only JavaScript production source after your reviewed checkout step:

```yaml
# First check out the intended source using your repository's reviewed checkout method.

- name: Lines of code badge
  uses: CodeAnthem/GHA-LoC-Badge@v2
  with:
    directory: .
    patterns: 'src/**/*.js'
    badge: badge.svg
```

Link a badge published on another branch (same branch and path):

```markdown
[![Source LoC](/../images/loc.svg)](https://github.com/<owner>/<repo>/tree/images)
```

### Publishing workflow fragment (add checkout before use)

Grant `contents: write` on the **job** that publishes. Pass `GH_TOKEN` only on the action step that sets `badge_branch`. When publishing runs, the target branch is **replaced wholesale**—only the badge file remains on that branch.

```yaml
name: Lines of code badge

on:
  push:
    branches:
      - main
    paths:
      - 'src/**/*.js'
      - '.github/workflows/loc.yml'
  workflow_dispatch:

permissions:
  contents: read

jobs:
  badge:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: write
    steps:
      # First check out the intended source using your repository's reviewed checkout method.

      - name: Count and publish badge
        uses: CodeAnthem/GHA-LoC-Badge@v2
        env:
          GH_TOKEN: ${{ github.token }}
        with:
          directory: .
          patterns: 'src/**/*.js'
          badge: loc.svg
          badge_label: Source LoC
          badge_branch: images
```

Workflow-level `permissions` apply to every job in the workflow; job-level `permissions` narrow access for that job only. Steps that only count and write the SVG in the workspace do not need `GH_TOKEN` or `contents: write`.

## Contract

### What it counts

- Counts **physical lines** in matched files.
- An empty file is **0** lines.
- A final line without a trailing newline still counts as one line; a trailing newline does **not** add an extra line.
- By default, **blank lines are ignored** (only spaces or tabs). Set `ignore_blank_lines` to `false` to count them.
- **Comments count** like any other line.

### Inputs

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

### Outputs

| Output | Meaning |
| --- | --- |
| `total_lines` | Physical lines across counted files. |
| `counted_files` | Number of files included. |
| `elapsed_ms` | Scan time in milliseconds. |
| `output_path` | Absolute path of the SVG. |
| `output_dir` | Absolute path of the SVG's directory. |
| `ignored_files` | Number of matches excluded by `ignore`. |

## Compatibility

- **Tested:** GitHub-hosted Ubuntu 24.04, Node.js 24, including the local bundled action and Node test suite. See the Tests and Run action workflows for execution evidence.
- **Supported:** GitHub Actions runners supporting Node.js 24 actions; publishing additionally requires `git`, `gh`, a scoped token and a dedicated writable badge branch.
- **Untested:** Windows and macOS runner execution has not been independently verified for this release.

Repositories enforcing full-length action SHA pins must use the full commit SHA instead of `@v2` or an exact version tag. Resolve the exact release tag to its full commit SHA before pinning. The previous `v2.0.1` release resolves to `f0269b7e4b64eaf2ab4aebde49362d2559bde2e8`.

## Versions

Dependency versions and the action bundle are recorded in `package.json`, `package-lock.json`, and [CHANGELOG.md](CHANGELOG.md).

| Reference | When to use |
| --- | --- |
| `CodeAnthem/GHA-LoC-Badge@v2` | Recommended — mutable rolling major tag, advanced only to approved compatible 2.x releases |
| `CodeAnthem/GHA-LoC-Badge@v2.0.2` | Fixed 2.0.2 release; does not automatically receive security fixes |
| `CodeAnthem/GHA-LoC-Badge@<full-commit-sha>` | Strongest reproducibility; review and explicitly update the SHA for security fixes |

## Security & Reliability

The action stays small and predictable: carefully selected dependencies, pinned builds, automated checks, and conservative workflow permissions.

- **Minimal dependencies** — A few npm packages are bundled into `dist/index.js`; manifests and lockfiles in this repo show exactly what is built and tested.
- **Reproducible builds** — `npm run verify:bundle` rebuilds the bundle and fails if `dist/` drifts from source; releases ship the committed bundle callers execute.
- **Automated dependency audits** — The [Dependency Audit](https://github.com/CodeAnthem/GHA-LoC-Badge/actions/workflows/dependency-audit.yml) workflow runs `npm ci --ignore-scripts` and `npm audit --audit-level=moderate` on lockfile changes, weekly, and on demand. Tests also audit after install.
- **Dependabot** — [Dependabot alerts](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-alerts) can monitor advisories between scheduled runs when enabled for the repository. Scheduled workflows may [pause after prolonged inactivity](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule); pushes and manual runs still apply.
- **Tested releases** — CI runs bundle verification and the Node test suite on changes to source, tests, `dist/`, and action metadata. Prefer tagged releases or full SHAs over floating branches.
- **Least privilege** — Set workflow or job `permissions` to the minimum each job needs. Grant `contents: write` on the publishing **job**; pass `GH_TOKEN` only on the action **step** that sets `badge_branch`. Use `persist-credentials: false` on checkout when the job does not need git credentials.

Normal HTTPS publishing with a token rejects the branch named by the event ref and the resolved repository default branch. These checks rely on trusted repository/ref metadata and do not independently verify the actual checked-out branch. Protect code branches independently. Token redaction in reported command errors is best effort, not a guarantee.

- **Internal CI:** Uses native Git to fetch the exact public event commit without checkout credentials. The npm jobs use Node 24 from the hosted tool cache (minimum 24.24.0), or an exact official distribution checked against a reviewed SHA-256 digest. The local action runs under the runner's separate Node 24 Actions runtime. These controls do not change the published action or dictate how consumers check out private repositories.
- **Monitoring limits:** The weekly dependency audit, push checks and Dependabot alerts cover known npm advisories; they do not prove all vulnerabilities have been discovered. The hosted image and embedded Actions runtime remain provider trust dependencies. The existing weekly audit also checks the official Node release index for newer Node 24 security releases; failures prompt a maintainer review of the minimum version and fallback digest. This is a maintenance alert after the weekly audit, not a pre-execution runtime gate. No runtime is automatically upgraded by that check. Low-severity npm findings do not fail the configured moderate threshold; release reviews inspect all severities. Public scheduled workflows can be disabled after prolonged inactivity.

## Token and branch safety

The normal caller supplies its own repository context and token for publishing; no maintainer account token is required or distributed by this action. Count-only operation does not need a write token. Use a trusted checkout, scan directory and patterns, and a dedicated output path. Paths and symlinks are not sandboxed; scans can consume substantial resources. Use source-only patterns and a bounded timeout. Do not pass untrusted event data into paths or publishing configuration; do not execute untrusted code in a job with write access. GitHub grants permissions per job, not per step. Publishing uses the caller's GitHub token and `gh auth setup-git`, and intentionally force-updates the named badge branch. Prefer disposable hosted runners for publishing; the GitHub CLI changes Git credential-helper configuration, which may persist on a self-hosted runner. Use the caller repository token rather than a broad personal token.

`contents: write` allows pushes to branches without protection. Protect your default branch with rules, use a dedicated `badge_branch` (for example `images`), and scope write permission to the publishing job only.

## Development

Source lives in `src/`; `npm test` rebuilds `dist/index.js` and runs tests. Do not edit `dist/` by hand. See [CHANGELOG.md](CHANGELOG.md) for release notes.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Security reports: [SECURITY.md](SECURITY.md).

## Support

If you find GHA LoC Badge useful, consider supporting its development.

<a href="https://www.paypal.com/donate/?hosted_button_id=EAZHGF2VX7RCS"><img src="assets/branding/support.svg" width="248" alt="Support my work"></a>

## License

Project code: MIT. See [LICENSE](./LICENSE). The bundled third-party components retain their own licenses; see [third-party notices](NOTICE.md).

This project continues work originally published as [shadowmoose/GHA-LoC-Badge](https://github.com/shadowmoose/GHA-LoC-Badge). Copyright (c) 2020 Mike. The full license text and notices are in [LICENSE](./LICENSE).
