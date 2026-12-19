# Agent notes

GitHub Action that counts physical lines, writes an SVG badge, and optionally publishes that file to a dedicated branch. It does not rewrite application source branches.

Status: public repository `CodeAnthem/GHA-LoC-Badge`, default branch `main` (protected). The lines-of-code badge is `loc.svg` on branch `images`. Clean-history replacement of the archived fork.

## Read order

1. README.md
2. `action.yml` for inputs, outputs, and the committed bundle entrypoint.
3. CHANGELOG.md

## Layout

- `src/` — action source (`index.js`, `loc.js`, `publish.js`).
- `dist/index.js` — bundled entrypoint referenced by `action.yml`. Rebuild with `npm test`; do not edit by hand.
- `tests/loc.test.js` — Node test suite.
- `assets/branding/` — approved banner WebP and canonical `support.svg`.
- `.github/workflows/` — `tests.yml`, `run-action.yml`, `create-loc-badge.yml`, and `dependency-audit.yml`.
- `images` branch — `loc.svg` only (automation-maintained).

Requires Node.js 24 for development and CI.

## Checks

```bash
npm ci --ignore-scripts --no-audit --no-fund
npm audit --audit-level=moderate
npm run verify:bundle
npm test
actionlint
```

Fixture files are created under the system temp directory and removed after each test.

## Internal workflow trust model

- Only this public repository on GitHub-hosted Ubuntu x64 uses anonymous native Git checkout of the exact event SHA. Never reuse this procedure for private repositories, untrusted PRs or trees requiring submodules, symlinks, LFS/custom attributes or npm configuration without a new review.
- Node 24 shell runtime: `.github/scripts/node24.sh` selects the highest complete stable hosted installation at or above the reviewed security floor, or verifies a fixed official archive SHA-256 before extraction. The weekly audit checks the official Node security release index after dependency auditing as a maintenance alert, not a pre-execution gate. It does not automatically change the pin. Maintain the minimum and fallback digest together following signed Node release checksums. The JavaScript Actions runtime is separate and provider-managed.
- No external `uses:` actions in internal workflows. Preserve the local action self-tests, weekly dependency audit, trusted-main badge guard and least-privilege jobs. This scoped design does not replace general checkout policy elsewhere.

## Rules

- Preserve consumer `action.yml` inputs and outputs unless the maintainer approves a breaking change.
- `badge_branch` must not target the default branch or the checked-out branch; publishing replaces only the named badge branch.
- New human commits use the approved identity in CodeAnthem repository standards (maintainer-approved public Git identity).
- Badge commits on `images` use the GitHub Actions bot identity only in that automation path.
- Do not commit secrets, local account names, or home-directory paths.
- Do not rewrite history on the archive repository. Published tags stay immutable once created.

## Approval

Ask the maintainer before a push that was not authorized, a tag, a release, a visibility change, a workflow dispatch, or a credential change. Funding and banner URLs are approved for this product; do not swap them for another product's links.
