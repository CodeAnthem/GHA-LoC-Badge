# Agent notes

GitHub Action that counts physical lines, writes an SVG badge, and optionally publishes that file to a dedicated branch. It does not rewrite application source branches.

Status: private replacement checkout at source pin `06a118c`, not yet committed.

## Read order

1. README.md
2. `action.yml` for inputs, outputs, and the committed bundle entrypoint.
3. CHANGELOG.md

## Layout

- `src/` — action source (`index.js`, `loc.js`, `publish.js`).
- `dist/index.js` — bundled entrypoint referenced by `action.yml`. Rebuild with `npm test`; do not edit by hand.
- `test/loc.test.js` — Node test suite.
- `.github/workflows/` — `tests.yml`, `run-action.yml`, and `create-loc-badge.yml`.

Requires Node.js 24 for development and CI.

## Checks

```bash
npm test
```

Fixture files are created under the system temp directory and removed after each test.

## Rules

- Preserve consumer `action.yml` inputs and outputs unless the maintainer approves a breaking change.
- `badge_branch` must not target the default branch or the checked-out branch; publishing replaces only the named badge branch.
- New human commits use the approved identity in CodeAnthem repository standards (`standards/privacy.md`).
- Badge commits on `images` use the GitHub Actions bot identity only in that automation path.
- Do not commit secrets, local account names, or home-directory paths.
- Do not rewrite history on the archive repository. Published tags stay immutable once created.

## Approval

Ask the maintainer before a push, tag, release, visibility change, funding or banner change, license change, workflow dispatch, or credential change unless the task already authorizes it.

## Current gaps

- First commit and push to the private replacement remote are pending maintainer approval.
- Publication assets (banner, approved donation URL, contribution templates) are owner decisions.
