#!/usr/bin/env bash
# Offline recovery drill for the published institutional site only.
set -euo pipefail
pin=5e34b549de3b7939fa6df8b48a7f63ea94d819a9
source="$(git rev-parse --show-toplevel)"
test "$(git -C "$source" rev-parse --verify "$pin^{commit}")" = "$pin"
test "$(git -C "$source" rev-parse --is-shallow-repository)" = false
tmp="$(mktemp -d)"
trap 'rm -rf -- "$tmp"' EXIT
git init --bare --quiet "$tmp/stage.git"
git -C "$tmp/stage.git" fetch --quiet --no-tags -- "$source" "$pin:refs/heads/institutional"
git -C "$tmp/stage.git" bundle create "$tmp/institutional.bundle" refs/heads/institutional
git init --bare --quiet "$tmp/empty.git"
git -C "$tmp/empty.git" bundle verify "$tmp/institutional.bundle"
git clone --quiet --branch institutional -- "$tmp/institutional.bundle" "$tmp/restored"
test "$(git -C "$tmp/restored" rev-parse HEAD)" = "$pin"
git -C "$tmp/restored" fsck --full --no-reflogs --no-progress
git -C "$source" archive "$pin" | sha256sum > "$tmp/reference.sha256"
git -C "$tmp/restored" archive HEAD | sha256sum > "$tmp/restored.sha256"
cmp "$tmp/reference.sha256" "$tmp/restored.sha256"
(
 cd "$tmp/restored"
 node --test scripts/institutional-quality.test.mjs
)
printf 'Recovery PASS: pin %s restored from standalone bundle, source and restored archive SHA-256 match: ' "$pin"
cat "$tmp/restored.sha256"
