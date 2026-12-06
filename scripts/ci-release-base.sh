#!/usr/bin/env bash
# Prints the commit the CI release check (npm run release:check) compares the checkout with.
#
#   EVENT_NAME=pull_request BASE_REF=main bash scripts/ci-release-base.sh
#   EVENT_NAME=push PUSH_BEFORE=<sha> bash scripts/ci-release-base.sh
#
# Pull request: the merge base with the current target branch, so only the PR's own changes
# count (the same base as the editorial gate). Push: the commit the branch pointed to before the
# push; a new branch (all-zero before) compares with HEAD's first parent.
#
# Fails closed: when no base can be verified as a commit in this checkout (no target branch, no
# merge base, a root commit, a force-pushed-away commit, any other event), it prints the reason
# to stderr and exits 1. The release check never runs against a guessed or empty base.
set -euo pipefail

fail() { echo "release base: $*" >&2; exit 1; }
zero="0000000000000000000000000000000000000000"

case "${EVENT_NAME:-}" in
  pull_request)
    [ -n "${BASE_REF:-}" ] || fail "the pull request names no target branch"
    base="$(git merge-base "origin/${BASE_REF}" HEAD 2>/dev/null)" || fail "no merge base between origin/${BASE_REF} and HEAD"
    ;;
  push)
    before="${PUSH_BEFORE:-}"
    if [ -z "$before" ] || [ "$before" = "$zero" ]; then
      base="$(git rev-parse --verify --quiet 'HEAD^1^{commit}')" || fail "new branch at a root commit: no earlier release to compare with"
    else
      base="$before"
    fi
    ;;
  *)
    fail "unsupported event '${EVENT_NAME:-}'"
    ;;
esac

case "$base" in
  -*) fail "base '$base' is not a commit" ;;
esac
git rev-parse --verify --quiet "${base}^{commit}" >/dev/null || fail "base '$base' is not a commit in this checkout (force-pushed away, or not fetched)"
git rev-parse "${base}^{commit}"
