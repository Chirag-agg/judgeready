#!/usr/bin/env bash
# Needs Node 18+ and a logged-in `claude` CLI. Uses your Claude usage. Options: evals/run-triggers.mjs
exec node "$(dirname "$0")/run-triggers.mjs" "$@"
