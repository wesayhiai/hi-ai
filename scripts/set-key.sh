#!/bin/bash
# Puts the owner's Anthropic API key into Netlify (secret, functions only), so written plans switch on. You paste
# the key; nothing here prints or stores it anywhere else. Run it after the site is linked to its Netlify project.
#
#   bash scripts/set-key.sh
#
# The key is checked with Anthropic first (listing models is free); nothing is saved unless Anthropic accepts it.
# Adapted from Shake It Local's script.

set -u
cd "$(dirname "$0")/.." || exit 1
NETLIFY="${NETLIFY_BIN:-/Users/chrisvincent/Sites/motion-demos/node_modules/.bin/netlify}"
SITE="${NETLIFY_SITE_ID:-$(node -e 'try{console.log(require("./.netlify/state.json").siteId||"")}catch{console.log("")}')}"
if [ -z "$SITE" ]; then echo "This folder isn't linked to a Netlify project yet. Nothing was saved."; exit 1; fi

echo "Copy your key in the Anthropic console (the copy button next to it)."
printf "Then click here and press Enter. No need to paste: we read it from the clipboard. "
IFS= read -rs pasted
while IFS= read -rs -t 1 more; do pasted="$pasted $more"; done
echo
key=$(printf '%s' "$pasted" | grep -oE 'sk-ant-[A-Za-z0-9_-]{20,}' | head -1)
if [ -z "$key" ] && command -v pbpaste >/dev/null; then
  key=$(pbpaste | grep -oE 'sk-ant-[A-Za-z0-9_-]{20,}' | head -1)
  [ -n "$key" ] && printf '' | pbcopy && echo "Read the key from your clipboard, and cleared the clipboard."
fi
unset pasted more
if [ -z "$key" ]; then echo "No key on the clipboard or in what you typed (a key starts with sk-ant-). Nothing was saved."; exit 1; fi

code=$(printf 'x-api-key: %s\n' "$key" | curl -s -o /dev/null -w '%{http_code}' -H @- -H 'anthropic-version: 2023-06-01' https://api.anthropic.com/v1/models)
if [ "$code" != "200" ]; then
  echo "Anthropic didn't accept that key (HTTP $code). Make a new one on the console's API keys page and run this again. Nothing was saved."
  unset key; exit 1
fi
echo "Anthropic accepts the key."

"$NETLIFY" env:unset ANTHROPIC_API_KEY --force --site "$SITE" >/dev/null 2>&1
if "$NETLIFY" env:set ANTHROPIC_API_KEY "$key" --secret --scope functions --context production deploy-preview branch-deploy --force --site "$SITE" >/dev/null; then
  echo "Key saved in Netlify (secret, functions only). It takes effect on the next deploy."
else
  echo "Netlify didn't save it."; unset key; exit 1
fi
unset key
echo "All done. You can close this tab."
