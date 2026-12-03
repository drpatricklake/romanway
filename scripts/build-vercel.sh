#!/bin/sh
set -eu

if [ -n "${ROMANWAY_CLASSROOM_PILOT_WEB_CONFIG:-}" ]; then
  node scripts/build-classroom-pilot.mjs
  python3 scripts/verify-assets.py --deployment .vercel/output/static
else
  python3 scripts/verify-assets.py --deployment .
  node scripts/build-public-practice.mjs
  python3 scripts/verify-assets.py --deployment .vercel/output/static
  test ! -d .vercel/output/functions
fi
