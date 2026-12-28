#!/bin/sh
# Local verification only. No instance commands.
set -eu
cd "$(dirname "$0")/.."
if [ "$(node -p 'process.versions.node')" != "$(cat aiux-hosted/.nvmrc)" ]; then
  echo 'Use the Node version pinned in aiux-hosted/.nvmrc' >&2
  exit 1
fi
node --test tests/*.test.cjs
python3 scripts/build-candidate.py
python3 scripts/check-isolated.py
if [ "${1:-}" != '--reuse-build' ]; then
  (cd aiux-hosted && npm ci --no-audit --no-fund && pnpm lint && pnpm build)
fi
python3 scripts/check-release.py
node scripts/simulator/scale.cjs
python3 scripts/eval/benchmark.py
