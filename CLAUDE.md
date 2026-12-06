# HI AI (Say Hi AI)

A free resource and movement site: anyone tells us their role, tools, budget, location and goals and gets a
rules-based plan in the browser, plus an optional AI-written starter plan. "Hi AI" means human intelligence plus
artificial intelligence. The handoff kept that implied; on 6 Dec 2026 the owner asked for it to be woven in: human
intelligence first, with AI in support, said on the page. The site is multilingual. The project is called HI AI (folder
and repo `hi-ai`); the page itself still says "Say Hi AI" (one `BRAND` constant in `src/plan/engine.js` for the
generated text, plus the HTML).

Built from a single-file prototype on 6 Dec 2026. The prototype is kept at `docs/prototype.html` and the original
handoff at `docs/handoff.md`; read the handoff for the tone rules and the full task list.

## Tone rules (from the handoff, do not break)

- Broad, warm, informal but trustworthy. Never assume the reader is anxious, behind or an expert.
- Human intelligence first, with AI in support. Each task card reads "Your human intelligence" then "AI support", in
  that order. Never humans versus AI, and no "power up" wording.
- Everything factual has a source link, a date and a "Keep in mind" caveat. No invented stats, prices or features.
- Simple everyday words, no jargon, in every language. The site is multilingual, so never write "plain English". Start
  free or with tools people already pay for.

## Layout

| Path | What |
|---|---|
| `index.html`, `how-it-works/`, `privacy/`, `404.html` | The pages (Vite multi-page). No inline styles or scripts: the CSP forbids them. |
| `src/main.js` | Home page behaviour: question sheet, plan, written plan, weekly issue, reading list, local help. |
| `src/plan/engine.js` | The plan engine. Pure, shared by the page and `/api/plan`, so the AI is grounded in the plan the visitor sees. |
| `src/data/*.json` | Content: `roles` (12 roles), `options`, `guardrails`, `plan-copy`, `local` (help by place), `stories` (weekly issue), `feed` (reading list). |
| `src/styles.css`, `src/fonts.js` | Styles (design tokens in `:root`) and self-hosted fonts (no Google requests). |
| `netlify/functions/plan.mts` | `GET/POST /api/plan`. |
| `netlify/lib/claude.mjs`, `meter.mjs` | Claude client and settings; the spend meter (Netlify Blobs). Adapted from Shake It Local. |
| `ai.config.json` | Model (`claude-haiku-5-5`, effort low), caps ($10/month, 25% a day, 2,000 plans a day). |
| `site.config.json` | Operator name, contact email, domain. A production build fails while any is empty. |
| `scripts/` | `check-links.mjs`, `fake-anthropic.mjs` (free test double), `preview.sh`, `set-key.sh`. |
| `tests/` | Engine tests, `/api/plan` against the fake API, and a parity test against the prototype. |

## Commands

- `npm test`: all tests (no network, no spend).
- `npm run build`: static site into `dist/`.
- `npm run links`: check every outside link. Exit 1 on dead links or links that now land on a home page.
- Preview: start `hi-ai` with the preview tools (`~/Sites/.claude/launch.json`, port 4340). It builds, then serves
  `dist/` through `netlify dev` with the live headers and CSP, and `/api/plan` answered by the fake API.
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
