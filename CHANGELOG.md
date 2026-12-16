# Changelog

## 2.0.0

Maintained fork of shadowmoose/GHA-LoC-Badge (MIT, copyright 2020 Mike). Counts physical lines, renders an SVG badge, and can publish `loc.svg` to a dedicated branch without importing historical Git objects from prior repository ids.

### Added

- Blank-line handling, pipe-separated patterns, and badge publishing with token redaction in errors.
- Guards that reject publishing to the repository default branch or the checked-out branch.

### Consumer compatibility

- `action.yml` inputs, outputs, and `dist/index.js` entrypoint match the 2.0.x contract at the reviewed export pin.
