#!/bin/bash
# Local preview of the production build at http://localhost:4340, with /api/plan and /api/situation answered by the
# fake Claude API (free, canned replies; the situation box is read with the page's own word list) and Netlify's
# headers, CSP included, applied as they are live. Rebuilds first.
# For quick page edits without the API, "npm run dev" runs Vite alone.
# Needs the Netlify CLI; by default the copy in motion-demos (set NETLIFY_BIN to use another).
# Two previews at once (another session already has 4340): the preview tools pass a free port as PORT, or pass the
# site's port and the fake API's as arguments, e.g. 4342 4399. The fake API sits 58 above the site unless given, and
# netlify dev's own static server 341 below it (3999, its default, for 4340).
cd "$(dirname "$0")/.." || exit 1
PORT="${1:-${PORT:-4340}}"
FAKE_PORT="${2:-$((PORT + 58))}"
STATIC_PORT="$((PORT - 341))"
npm run build --silent || exit 1
node scripts/fake-anthropic.mjs --port "$FAKE_PORT" &
FAKE=$!
trap 'kill $FAKE 2>/dev/null' EXIT
ANTHROPIC_API_KEY=sk-ant-fake ANTHROPIC_BASE_URL="http://127.0.0.1:$FAKE_PORT" \
  "${NETLIFY_BIN:-/Users/chrisvincent/Sites/motion-demos/node_modules/.bin/netlify}" dev --offline --dir dist --port "$PORT" --staticServerPort "$STATIC_PORT" --no-open
