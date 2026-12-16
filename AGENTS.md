# Agent notes

GitHub Action that counts physical lines, writes an SVG badge, and optionally publishes that file to a dedicated branch. It does not rewrite application source branches.

Status: private repository `CodeAnthem/GHA-LoC-Badge`, default branch `main`, head `a69b6d88eebb47c113034fad585d2aa37418eca9`. Clean-history replacement of the archived fork; publication preparation complete in-tree. Visibility remains private until the maintainer approves release.

## Read order

1. README.md
2. `action.yml` for inputs, outputs, and the committed bundle entrypoint.
3. CHANGELOG.md

## Layout

- `src/` — action source (`index.js`, `loc.js`, `publish.js`).
- `dist/index.js` — bundled entrypoint referenced by `action.yml`. Rebuild with `npm test`; do not edit by hand.
- `test/loc.test.js` — Node test suite.
- `assets/branding/` — approved banner WebP and canonical `support.svg`.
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

Ask the maintainer before a push that was not authorized, a tag, a release, a visibility change, a workflow dispatch, or a credential change. Funding and banner URLs are approved for this product at publication-prep; do not swap them for another product's links.

## Current gaps

- GitHub ruleset that blocks the Actions token from pushing to `main` is documented in the README and is pending configuration until the repository is public (or when the maintainer enables the matching protection while private).
- The `images` branch and `loc.svg` appear after the first authorized `loc` workflow run.