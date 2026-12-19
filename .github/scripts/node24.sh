#!/usr/bin/env bash
# Internal Ubuntu x64 CI only. Prefer GitHub's patched tool cache; otherwise
# use the exact official distribution whose signed checksum was reviewed.
set -euo pipefail
minimum=24.24.0
fallback_sha=e18f625c59096773a08eabc889e41a9b44a265478ca3ad36441b66f8216dde17
[[ "${RUNNER_OS:-}" = Linux && "${RUNNER_ARCH:-}" = X64 ]]
[[ -n "${RUNNER_TOOL_CACHE:-}" && -n "${RUNNER_TEMP:-}" && -n "${GITHUB_PATH:-}" && -n "${GITHUB_ENV:-}" ]]
# Monitoring only: this mutable release index is data, never an executable or
# source of an automatically accepted download pin. Fail on a newer security release.
if [[ "${1:-}" = --check-security ]]; then
  [[ $# = 1 && -n "${LOC_NODE_BIN:-}" && -n "${LOC_NODE_VERSION:-}" ]]
  [[ "$(command -v node)" = "$LOC_NODE_BIN/node" ]]
  [[ "$(node --version)" = "v$LOC_NODE_VERSION" ]]
  index=$(mktemp "$RUNNER_TEMP/loc-node-index.XXXXXXXX")
  trap 'rm -f "$index"' EXIT
  curl --disable --fail --silent --show-error --proto '=https' --max-time 30 --max-filesize 10000000 --output "$index" https://nodejs.org/dist/index.json
  node --input-type=commonjs - "$index" "$minimum" "$LOC_NODE_VERSION" <<'JS'
const fs = require('node:fs');
const [file, floor, running] = process.argv.slice(2);
const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
if (!Array.isArray(rows)) throw Error('Invalid Node release index');
const releases = rows.filter(r => r && /^v24\.[0-9]+\.[0-9]+$/.test(r.version));
if (!releases.length || !releases.some(r => r.version === 'v' + floor && r.security === true) ||
    releases.some(r => typeof r.security !== 'boolean')) throw Error('Node security release metadata unavailable');
const compare = (a, b) => {
  const aa = a.replace(/^v/, '').split('.').map(Number);
  const bb = b.replace(/^v/, '').split('.').map(Number);
  return aa[0] - bb[0] || aa[1] - bb[1] || aa[2] - bb[2];
};
const seen = new Set();
for (const r of releases) {
  if (seen.has(r.version)) throw Error('Duplicate stable Node release entry');
  seen.add(r.version);
}
const latest = releases.filter(r => r.security).map(r => r.version).sort(compare).at(-1);
if (compare(latest, floor) > 0) {
  if (compare(running, latest) < 0) throw Error(`Maintenance alert: running Node ${running} and fallback ${floor} are below security release ${latest}`);
  throw Error(`Maintenance alert: running Node ${running} meets ${latest}, but fallback pin ${floor} needs review`);
}
console.log('Node security floor is current against the official release index: ' + floor);
JS
  exit 0
fi
[[ $# = 0 ]]
selected=''
shopt -s nullglob
for candidate in "$RUNNER_TOOL_CACHE"/node/24.*; do
  version=${candidate##*/}
  [[ "$version" =~ ^24\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]] || continue
  [[ -d "$candidate/x64" && -f "$candidate/x64.complete" && -x "$candidate/x64/bin/node" && -x "$candidate/x64/bin/npm" ]] || continue
  [[ "$(printf '%s\n' "$minimum" "$version" | sort -V | head -n1)" = "$minimum" ]] || continue
  if [[ -z "$selected" || "$(printf '%s\n' "${selected##*/}" "$version" | sort -V | tail -n1)" = "$version" ]]; then
    selected=$candidate
  fi
done
if [[ -n "$selected" ]]; then
  version=${selected##*/}
  bin="$selected/x64/bin"
  echo 'Node source: hosted tool cache'
else
  version=$minimum
  install=$(mktemp -d "$RUNNER_TEMP/loc-node24.XXXXXXXX")
  trap 'rm -rf -- "$install"' EXIT
  archive="$install/node.tar.xz"
  curl --disable --fail --silent --show-error --proto '=https' --max-time 120 --max-filesize 100000000 --output "$archive" "https://nodejs.org/dist/v${version}/node-v${version}-linux-x64.tar.xz"
  printf '%s  %s\n' "$fallback_sha" "$archive" | sha256sum --check --status
  tar -xJf "$archive" --no-same-owner --no-same-permissions -C "$install"
  rm -- "$archive"
  bin="$install/node-v${version}-linux-x64/bin"
  echo 'Node source: digest-pinned official distribution'
fi
[[ -x "$bin/node" && -x "$bin/npm" ]]
[[ "$("$bin/node" --version)" = "v$version" ]]
[[ "$("$bin/node" -p 'process.platform + ":" + process.arch')" = linux:x64 ]]
PATH="$bin:$PATH" "$bin/npm" --version
printf '%s\n' "$bin" >> "$GITHUB_PATH"
printf 'LOC_NODE_BIN=%s\nLOC_NODE_VERSION=%s\n' "$bin" "$version" >> "$GITHUB_ENV"
printf 'Selected Node %s\n' "$version"
trap - EXIT
