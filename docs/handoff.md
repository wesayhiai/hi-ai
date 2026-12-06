# Say Hi AI: handoff for Claude Code

## What this is
A free resource and movement site. Anyone, at any level of AI experience, tells us their role, tools, budget, location and goals, and gets a rules-based plan in the browser, plus an optional AI-written starter plan. The idea: sharpen your skills first, then power them up with AI. "Hi AI" means human intelligence plus artificial intelligence, but this is implied in tone, never explained on the page.

Owner: Sian Kelly Guy (SKG). Prototype was built as a single self-contained `index.html` (about 100 KB, vanilla JS, no build step, no dependencies). It is currently published as a private Claude artifact. Her domain was mentioned but never confirmed in the chat, so ask her for it.

## Tone rules (do not break these)
- Broad, warm, informal but trustworthy. Never assume the reader is anxious, behind or an expert. Tailor tone only from what they tell us.
- Skills first, then power up with AI. Never frame it as humans versus AI.
- Everything factual needs a source link, a date and a "Keep in mind" caveat. No invented stats, prices or features.
- Plain English, no jargon. Starts free or with tools people already pay for.

## What the prototype does today
- Landing page, "AI in plain English", weekly "This week in AI" issue with a world filter, a hand-curated reading list with filters, "Help near you", official help links, a pledge, and a form in a modal that builds the plan.
- Plan engine: `ROLES` (12 roles, 4 tasks each: [sink, title, ai, human, toolsByOwned, freeFallback]), plus `TOOLS`, `SINKS`, `CONC`, `EXP`, `BUDGET`, `SIZE`, `MIX`, `HOURS`, `GUARD`, `LOCAL`/`LOCS`/`EUG` (location help), `STORIES`, `FEED`.
- Locations covered: UK, Spain, Spain: Balearic Islands, France, US, elsewhere in the EU, other. Questions are numbered 1 to 11 (8 to 11 only for business owners).
- AI-written plan uses the artifact-only `window.claude.use('sample')` capability. **This does not exist outside the artifact viewer**, so it is the main thing to replace.
- Safe rendering: AI text goes through textContent/DOM creation only. Keep it that way.

## Build and setup tasks (priority order)
1. **Project setup.** Split `index.html` into a normal project (suggest Astro or plain Vite, static output) with the data pulled out into JSON/TS files: roles, stories, feed, local help. Keep design tokens (below) and accessibility (labels, focus states, reduced motion, dark mode).
2. **`POST /api/plan`** (serverless function). Replaces `sample`. Takes the form answers, rebuilds the grounding text server-side, calls the Claude API, streams plain text back. Reuse the prompt in `aiPrompt()` (search for it in `index.html`). Needs: API key in env vars only, per-IP and global rate limits, a hard daily spend cap, input validation against the known option keys (reject free text), max output tokens, and no logging of answers. Use a small, cheap model tier. Return friendly errors (busy, limit reached).
3. **Newsletter.** Sign-up form wired to a mailing tool Sian already uses (ask which). Double opt-in, GDPR-compliant, plain-English privacy note. She also wants a possible design-business edition later.
4. **Weekly content pipeline.** `FEED` and `STORIES` are hand-curated and dated, so they go stale. Build a scheduled job that drafts the next issue from a list of trusted sources (see `docs/sources.md`), writes it as JSON with source link, date, "so what" and "keep in mind", and holds it for Sian's approval before publishing. Nothing goes live unreviewed. Add a "last updated" stamp that updates automatically on approval.
5. **Link checker** in CI: fail the build on dead or redirected-to-homepage links in `LOCAL`, `FEED`, `STORIES` and the help sections.
6. **Location.** Currently a manual select. Optionally pre-select from the browser language or country header, never block on it. Add more countries on request.
7. **Privacy and analytics.** Privacy-friendly, cookie-free analytics only (for example Plausible or Fathom), no storing of form answers. Add a privacy page and a short "how this works" page. Sian is based in Spain, so treat everything as GDPR.
8. **Hosting.** Static site plus serverless functions (Vercel, Netlify or Cloudflare Pages). Custom domain, HTTPS, security headers and a CSP.

## Design tokens
Ink #0E1A3A, paper #F3F6FB, cobalt #2B4BFF, sun yellow #FFD23F, green #14785A. Fonts: Bricolage Grotesque (display) and Instrument Sans (body). Full light and dark themes are defined in the `:root` CSS at the top of `index.html`.

## Links to verify before launch
Most links came from official pages found while researching. These were added from general knowledge without being opened, so check them: sepe.es, mites.gob.es, aepd.es, acelerapyme.gob.es, soib.es, service-public.fr, bpifrance.fr, moncompteformation.gouv.fr, francetravail.fr, careeronestop.org, eeoc.gov, usa.gov/state-labor-offices, sba.gov, americassbdc.org, europa.eu/youreurope, nationalcareers.service.gov.uk, citizensadvice.org.uk/work, ico.org.uk, gov.uk/business-support-helpline.

## Caveats to keep on the page
- The AI plan is general information, not legal, financial or career advice.
- Some UK "free" AI courses include paid modules (reported by FE Week).
- France's plan to add AI skills to CPF priorities is a proposal tied to the 2027 budget law.
- Survey figures differ by source, and the page says so.

## Open questions for Sian
- The domain and brand assets (logo, favicon).
- Which mailing tool, and whether sign-up is in scope for launch.
- Who approves each weekly issue, and on what day.
- Which countries to add next.
- Budget cap for the AI plan feature.
