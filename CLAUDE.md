# HI AI

A free resource and movement site: anyone tells us their situation and gets a rules-based plan in the browser, plus
an optional AI-written starter plan. HI AI means human intelligence plus AI, but the page says "your skills", never
"human intelligence" (the owner's call, 6 Dec 2026). The one exception is the home page's top line, which the owner
asked for on 7 Dec 2026: "We say HI AI." unfolds letter by letter into "We say Human Intelligence supported by AI."
and folds back, above "Your skills, boosted by AI." ("boosted" on trial from 7 Dec 2026; it was "supported").
(`src/unfold.js`; an invisible unfolded copy holds the space so
nothing moves; reduced motion shows the full phrase). The brand is HI AI everywhere (it was "Say Hi
AI"): one `BRAND` constant in `src/plan/engine.js` for generated text, plus the HTML. The header mark is the "HI"
badge followed by "AI". The site is multilingual.

Also on 6 Dec 2026 the home page was rebuilt around one question box, like opening a chat: "What's your situation?".
The visitor types a sentence or two in any language and the page tailors itself (see "The situation box" below). The
question sheet is still there, behind "Answer a few quick questions" and "Change my answers".

Built from a single-file prototype on 6 Dec 2026. The prototype is kept at `docs/prototype.html` and the original
handoff at `docs/handoff.md`; read the handoff for the tone rules and the full task list.

## Tone rules (from the handoff, do not break)

- Broad, warm, informal but trustworthy. Never assume the reader is anxious, behind or an expert.
- Your skills first, with AI in support. Each task card reads "Your skills" then "AI support", in that order. Say
  "your skills", not "human intelligence". Never humans versus AI, and no "power up" wording.
- Everything factual has a source link, a date and a "Keep in mind" caveat. No invented stats, prices or features.
- Simple everyday words, no jargon, in every language. The site is multilingual, so never write "plain English". Start
  free or with tools people already pay for.

## Layout

| Path | What |
|---|---|
| `index.html`, `how-it-works/`, `privacy/`, `404.html` | The pages (Vite multi-page). No inline styles or scripts: the CSP forbids them. |
| `src/main.js` | Home page behaviour: situation box, question sheet, plan, written plan, weekly issue, reading list, local help. |
| `src/plan/engine.js` | The plan engine. Pure, shared by the page and `/api/plan`, so the AI is grounded in the plan the visitor sees. |
| `src/plan/situation.js` | The situation box, pure: the JSON schema and prompt for `/api/situation`, `readSituation()` (checks any reply), `cleanWelcome()`, the no-AI word list (`guessFromText()`), and which "This week" world and reading filter fit a plan. |
| `src/data/*.json` | Content: `roles` (12 roles), `options`, `guardrails`, `plan-copy`, `local` (help by place), `stories` (weekly issue), `feed` (reading list). |
| `src/styles.css`, `src/fonts.js` | Styles (design tokens in `:root`) and self-hosted fonts (no Google requests). |
| `netlify/functions/plan.mts` | `GET/POST /api/plan`. |
| `netlify/functions/situation.mts` | `POST /api/situation`: the box. |
| `netlify/lib/claude.mjs`, `meter.mjs`, `http.mjs` | Claude client and settings; the spend meter (Netlify Blobs), adapted from Shake It Local; the shared same-site/JSON/size checks. |
| `ai.config.json` | Model (`claude-haiku-5-5`, effort low), caps ($10/month shared, 25% a day, 2,000 plans and 4,000 situations a day). |
| `site.config.json` | Operator name, contact email, domain. A production build fails while any is empty. |
| `scripts/` | `check-links.mjs`, `fake-anthropic.mjs` (free test double), `preview.sh`, `set-key.sh`. |
| `tests/` | Engine and situation tests, `/api/plan` and `/api/situation` against the fake API, and a parity test against the prototype. |

## Commands

- `npm test`: all tests (no network, no spend).
- `npm run build`: static site into `dist/`.
- `npm run links`: check every outside link. Exit 1 on dead links or links that now land on a home page.
- Preview: start `hi-ai` with the preview tools (`~/Sites/.claude/launch.json`, port 4340). It builds, then serves
  `dist/` through `netlify dev` with the live headers and CSP, and both APIs answered by the fake API (it reads the
  box with the word list, so the preview reacts to what you type). If another session already has 4340, the preview
  tools pass a free `PORT` and `scripts/preview.sh` moves the fake API (+58) and netlify's static server (-341) with it.
- `npm run dev`: Vite alone, for quick page edits (no API; the dev server's inline styles are fine there).

## The written plan (`/api/plan`)

- The written plan comes back in the language the visitor picks (`language`, from `options.json`; the picker starts
  on the browser's language). The plan it grounds on stays in English for now.
- POST takes option keys only (`checkAnswers` in the engine rejects anything else); the server rebuilds the plan and
  the prompt itself. Answers are never logged or stored; logs carry only the kind of failure.
- Guards: Netlify rate limit 10/min per IP, same-site Origin, 4 KB body, `max_tokens` 3000, spend meter with
  monthly, daily and plans-a-day caps. Over a cap the page says so and the rules-based plan carries on.
- Env (Netlify, functions scope): `ANTHROPIC_API_KEY` (via `scripts/set-key.sh`), optional `AI_MODEL`,
  `AI_MONTHLY_CAP_USD`, `AI_DAILY_PLAN_CAP`, `AI_OFF=1`.
- The page renders AI text with `textContent` only. Keep it that way.
- Haiku 5.5 has no server-side refusal fallback; a refusal ends the stream with `[[error:refused]]`.

## The situation box (`/api/situation`)

- The hero is one question: "What's your situation?", a textarea (500 characters), a send button (Enter sends,
  Shift+Enter is a new line) and example chips that fill it, one of them in Spanish. Under it, the privacy line.
- POST takes `{text}` only. Claude (`claude-haiku-5-5`, effort low, `max_tokens` 1500, 8 s timeout, no retry) answers in
  structured output: the engine's option keys (audience, role, place, tools, experience, timeSinks, worries, team
  fields, language) or null/[] where the note doesn't say, plus `understood` and a one-line `welcome` in the note's
  language. Budget isn't asked; it stays "Free only".
- Nothing from the model is trusted: `readSituation()` keeps own fields with known keys only, caps lists, drops team
  answers for non-owners, fills place from the connection's country and language from Accept-Language, then runs
  `checkAnswers`. The page checks the answers again. `cleanWelcome()` drops links, markup and addresses, and the page
  sets the welcome with `textContent` only.
- The note is fenced in `<note>` tags (any the visitor typed are removed) and the rules say it is data, not
  instructions. The text is never logged or stored; logs carry only the kind of failure (a test checks this).
- Guards as `/api/plan`: 10/min per IP, same-site Origin, JSON only, 4 KB body, its own daily count
  (`dailySituationCap`, env `AI_DAILY_SITUATION_CAP`) and the shared money caps. `AI_OFF=1` turns both calls off.
- On success the page shows the plan straight away and a reply under the box (welcome, what it picked up, links to
  the plan, "This week" for their world, the reading list filter, help near them), sets the written plan's language,
  and fills the question sheet so "Change my answers" opens on it. Lists (tools, time sinks, worries) always follow
  the note; single answers the note didn't give keep what the page had.
- Not understood (a greeting, off-topic): the sheet opens with the welcome as its note, keeping only place and language.
- AI off, over a cap, busy, refused or failed: the page reads the note with the word list in the browser and opens
  the sheet prefilled, with a note to check it. When `/api/plan` GET already said the AI is off, nothing is sent.
- Showing a plan from the sheet tailors the page the same way (world, reading list), with or without the box.

## Content changes

- When a role, link or wording changes on purpose, add it to `CHANGES` in `tests/parity.test.mjs` so the parity
  test keeps checking everything else.
- Links fixed on 6 Dec 2026: the US state labour link (usa.gov page gone, now the Department of Labor's state
  offices list) and Fundae (España Digital refuses every visitor, now experienciafundae.es).
- Not reachable from anywhere on 6 Dec 2026: aiweekly.co (slopaganda story) and hepi.ac.uk (students story).
  Recheck before launch.
- The TUC link shows a Cloudflare check to scripts; check it by hand.

## Open questions for the owner

- Domain and brand assets (logo, favicon: `public/favicon.svg` is a stand-in drawn from the header badge).
- Operator name and contact email for the privacy page (`site.config.json`).
- Hosting account (Netlify team, GitHub owner) and the Anthropic key.
- Mailing tool for the newsletter, who approves each weekly issue and on what day, next countries, AI budget cap.
- Privacy-friendly analytics (none yet; the CSP and the privacy page need updating if one is added).

## Not built yet (handoff tasks 3 and 4)

- Newsletter sign-up with double opt-in.
- The weekly content pipeline: drafts the next issue from `docs/sources.md`, holds it for approval, stamps
  "last updated" on approval. `stories.json` and `feed.json` are the formats it should write.
