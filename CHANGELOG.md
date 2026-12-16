# Changelog

## 2.0.0

Maintained fork of shadowmoose/GHA-LoC-Badge (MIT, copyright 2020 Mike). Counts physical lines, renders an SVG badge, and can publish `loc.svg` to a dedicated branch without importing historical Git objects from prior repository ids.

### Added

- Blank-line handling, pipe-separated patterns, and badge publishing with token redaction in errors.
- Guards that reject publishing to the repository default branch or the checked-out branch.

### Security

- Bump `glob` to 14.0.6 (minimum verified fix for reported glob advisories; pulls `minimatch` 11.0.13 and `path-scurry` 3.0.3).
- Bump `@actions/core` to 3.0.1 so the lockfile resolves `@actions/http-client` 4.0.1 and `undici` 6.29.2 (clears busboy/undici/http-client advisories without downgrading http-client).
- Tests workflow runs `npm audit --audit-level=moderate` after `npm ci`.

### Consumer compatibility

- `action.yml` inputs, outputs, and `dist/index.js` entrypoint match the 2.0.x contract at the reviewed export pin.
