#!/bin/bash
# Local preview of the production build at http://localhost:4340, with /api/plan answered by the fake Claude API
# (free, canned text) and Netlify's headers, CSP included, applied as they are live. Rebuilds first.
# For quick page edits without the API, "npm run dev" runs Vite alone.
# Needs the Netlify CLI; by default the copy in motion-demos (set NETLIFY_BIN to use another).
cd "$(dirname "$0")/.." || exit 1
npm run build --silent || exit 1
node scripts/fake-anthropic.mjs --port 4398 &
FAKE=$!
trap 'kill $FAKE 2>/dev/null' EXIT
ANTHROPIC_API_KEY=sk-ant-fake ANTHROPIC_BASE_URL=http://127.0.0.1:4398 \
  "${NETLIFY_BIN:-/Users/chrisvincent/Sites/motion-demos/node_modules/.bin/netlify}" dev --offline --dir dist --port 4340 --no-open
