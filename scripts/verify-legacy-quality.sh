#!/usr/bin/env bash
set -euo pipefail

legacy_sha=5733ff6a3ff3d8901c38d627ecca2ad89dc343da
repo="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
if ! git -C "$repo" cat-file -e "$legacy_sha^{commit}"; then
  printf 'Required legacy commit %s is missing; checkout full history (fetch-depth: 0).\n' "$legacy_sha" >&2
  exit 1
fi
snapshot="$(mktemp -d)"
trap 'rm -rf -- "$snapshot"' EXIT
git -C "$repo" archive --format=tar "$legacy_sha" | tar -xf - -C "$snapshot"
(
  cd "$snapshot"
  npm test
  npm run validate:site
)
