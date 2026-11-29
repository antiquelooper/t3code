#!/usr/bin/env bash
# Prints the upstream stable release tag (vX.Y.Z) that HEAD is built on.
#
# `custom` is "upstream stable tag + this fork's own commits", so the nearest
# stable tag in its history is its base. Needs full history (fetch-depth: 0).
# Only upstream's stable tags are fetched, into this clone only: nightly and
# preview tags are noise, and a `v*.*.*` tag pushed to origin would fire
# upstream's release.yml.
set -euo pipefail

url=${UPSTREAM_URL:-https://github.com/pingdotgg/t3code.git}

refspecs=()
while read -r tag; do
  refspecs+=("refs/tags/$tag:refs/tags/$tag")
done < <(git ls-remote --tags --refs "$url" 'v*' | sed 's|.*refs/tags/||' | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$')

git fetch --quiet --no-tags "$url" "${refspecs[@]}"
git describe --tags --abbrev=0 --match 'v[0-9]*' --exclude 'v*-*' HEAD
