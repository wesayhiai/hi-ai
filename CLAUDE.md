# HI AI

A free resource and movement site: anyone tells us their situation and gets a rules-based plan in the browser, plus
an optional AI-written starter plan. HI AI means human intelligence plus AI, but the page says "your skills", never
"human intelligence" (the owner's call, 6 Dec 2026). The one exception is the unfolding wordmark. In version D it's
the header's logo (the owner, 8 Dec 2026: "try with the animated subhead being the logo, with AI support", then
"the animated logo should be in the nav, lighter font colour and simpler font", "remove above the headline" and
"actually use the same font just lighter weight and colour"): "hiai" unfolds letter by letter into "human
intelligence, with ai support" and folds back (`src/unfold.js`). The wordmark's own letters stay as they are; the
ones that grow are Unbounded too, light (300, against the wordmark's 900; the owner, 9 Dec 2026: "lighter font on
the logo animation"; every weight in styles.css needs a Figtree stand-in measured, so 300 was added to WEIGHTS in
`scripts/font-fallbacks.mjs`) and grey (#8A8A97), at 0.85 of their size where there's room (the owner, 8 Dec
2026: "make the lighter text bigger"; `.unfold .x` sizes them to fit: from 641px up to the motto, on phones to the
screen's edge). The plain "hiai" holds the space and the unfolding line lies over it, so the header never moves.
Open, the line is about 455px wide (360px at 641px, 275px on a 320px phone): an edition's name beside the mark
steps aside while it's open, and up to 640px so does "Human made, AI supported.". The header stays on screen, so it only plays while the page is near its top (it folds away
once you scroll down); without JavaScript and with reduced motion it's the plain wordmark. Every page made from
index.html has it; the 404, privacy and how-it-works pages keep the plain one. Before D it was the home page's top
line, over the headline: "We say HI AI." into "We say Human Intelligence boosted by AI.", with H, I and AI in violet
(7 Dec 2026). D has nothing above the headline. D's headline turns through the kinds of work (the owner, 8 Dec 2026:
"have the sectors rotate between your skills"): "Your skills,", "Your creative skills,", "Your media skills,"… over
"supported by AI." (`src/turn.js`). Every version sits in one grid cell at the end of the first line, so nothing
moves; the kind of work has a lime underline. Picking a pill stops it on that work, picking it again sets it turning;
reduced motion doesn't turn. The words are `work.json`'s `skills` (or its shorter `word`: "sales"), in index.html,
kept in step by `tests/work.test.mjs`. The brand is HI AI everywhere (it was "Say Hi
AI"): one `BRAND` constant in `src/plan/engine.js` for generated text, plus the HTML. The header mark is the
handover's "hiai" wordmark in two tones, without its "we say" line (the owner, 7 Dec 2026: "make the nav logo just
hiai"; the footer keeps "we say"). On the right of the header, "Human made, AI supported." links to We say HI AI
(`#pledge` on the home page and editions, `/#pledge` elsewhere), on two lines on phones. The "Free first step"
button that sat there is removed for now (the owner, 7 Dec 2026). The site is multilingual.

Also on 6 Dec 2026 the home page was rebuilt around one question box, like opening a chat: "What's your situation?".
The visitor types a sentence or two in any language and the page tailors itself (see "The situation box" below). The
question sheet is still there, behind "Answer a few quick questions" and "Change my answers". Since 11 Dec 2026 (branch
`claude/plan-page`, not live) the sheet, the plan under the card and the written plan are gone: the card's sentence
goes to the plan page, which asks with buttons and has an assistant (see "The plan page and its assistant").

Built from a single-file prototype on 6 Dec 2026. The prototype is kept at `docs/prototype.html` and the original
handoff at `docs/handoff.md`; read the handoff for the tone rules and the full task list.

## Tone rules (from the handoff, do not break)

- Broad, warm, informal but trustworthy. Never assume the reader is anxious, behind or an expert.
- Your skills first, with AI in support. Each task card reads "Your skills" then "AI support", in that order. Say
  "your skills", not "human intelligence". Never humans versus AI, and no "power up" wording.
- Everything factual has a source link, a date and a "Keep in mind" caveat. No invented stats, prices or features.
- Simple everyday words, no jargon, in every language. The site is multilingual, so never write "plain English". Start
  free or with tools people already pay for.
- The voice, the name "We say HI AI" and the wording: see "Brand voice" below.

## Brand voice (picked 11 Dec 2026)

The owner picked these on 11 Dec 2026 from the voice page (private: https://claude.ai/artifact/KSvGurWYXGy6YGZSnSmtkr,
which has the reasons, examples and evidence; the history is in the voice session's notes, `hi-ai-voice-and-name.md`).
This section is the rulebook for new copy, kits, posts and the plan assistant's prompt. The site itself says "Your
skills, supported by AI." / "Your skills" + "AI support": the owner went back to it on 11 Dec 2026 (see "Where it
changes" below).

### The name and the belief

- **The name is "We say HI AI"** (option A). It isn't a pledge: nothing to take, sign or vow. You say it, and you work
  that way. Join: button "Say it with us", card "Sam Lee says HI AI.", badge "I say HI AI." / "We say HI AI.", hashtag
  #WeSayHIAI. Hook: "Say hi to AI, on your terms: your best work, and time for the long lunch."
- **Wording: the skills wording** (11 Dec 2026, evening, the owner: "go back to your skills, with AI support", then
  "Yes, all of it"). Earlier that day they had picked "Your know-how, taken further with AI." "for now"; it was live on
  the site for about an hour, then everything went back. Don't bring the know-how wording back unless the owner asks.
  - Tagline: "Your skills, supported by AI."
  - Turning headline: "Your <hospitality> skills, / supported by AI."
  - Belief: "Our skills lead. We use AI to support them."
  - Plan card labels: "Your skills" then "AI support".
  - Supporter card / badge: "Sam Lee says HI AI." with "My skills, supported by AI." / "Our skills, supported by AI."
  - Logo unfold: "human intelligence, with ai support". The motto "Human made, AI supported." stays.
  - Keep each string in one place (a constant or the JSON), so the wording can change again.
- **The spine:** progressive (step by step, on top of what you know), responsible (check it, own it, say when you used
  it, keep private things private), informed (know what an app does, what it costs and where your data goes).
- **Now** (how we work): Our skills lead. We use AI to support them. / We learn an app before we rely on it:
  what it does, what it costs, where our data goes. / We check every result, and own it. / We say when we used AI. /
  We keep private things out of AI apps, at work and at home.
- **Next** (what we're building): skills that get sharper every year, AI skills included; young people learning the
  craft, with AI's support; better work for clients (back sooner, better researched, better value); time back for
  family and the things we love, and work from where the work allows.

### How we sound

Confident, not cocky. Ambitious, not hyped. Direct, not preachy (never tell anyone off for using AI, or for not using
it). Everyday, not jargon (one idea a line, in any language). Human, not hustle. Together, not alone.

Two tones from one voice: for people new to AI, one weekly task and "that time is yours"; for people using AI most weeks,
what's worth adding next, templates and spot-checks. Never assume anyone is anxious, behind or an expert.

### Writing rules

- **Show it, don't announce it.** Put "uses AI well" in the list of what a good designer, chef or accountant does, then
  say what their clients get (work back sooner, shorter timelines, lower costs, research that goes wider and stays
  focused, a better product). Lead with the craft, then the AI skill. No lectures that "AI is a skill".
- **AI is never "a tool".** Name the product (ChatGPT, Claude, Gemini, Copilot) or say "app" or "assistant". "Tools" is
  fine for software in general (Excel, Canva, a booking system).
- **No servant words, and AI isn't a person.** Never "put AI to work", "harness AI", "make AI work for you", "grunt
  work", "hand it the legwork"; never "teammate", "partner", "sidekick", "coach". People are the subject: "Use AI to
  sort the invoices", never "AI sorts your invoices for you".
- **No hype.** Never supercharge, power up, boost (outside a picked tagline), unlock, game-changer, revolution, journey,
  leverage, upskill, AI-powered, AI-first, future-proof, "don't get left behind". Never "plain English": the site is in
  every language.
- **Human moments.** Show an everyday moment that using AI well makes room for (the school run, a long lunch, a swim
  before work, a hobby picked back up, work sent from somewhere you chose), always paired with the quality of the work:
  "Home for the school run, and the work still goes out on time." A moment, not a slogan: never "work-life balance",
  "four-day week", "work from anywhere", "passive income", "work less".
- **Honest.** Say "can", never "will". Time saved is the reader's to spend, not our promise; never a number of hours.
  It rests on the craft. Remote is an option, not a rule. A plan or post never invents someone's life.
- **Earned, not a checklist.** "Learned by doing", "years of practice", "your eye", "the judgement clients come to you
  for". Never "skill sets", "competencies", "upskill".
- "Human intelligence" appears only in the logo unfold. "We" is the community, "you" the reader, "I" only in lines
  people say for themselves (a card, a badge, a post). Short lines ending in a full stop; curly apostrophes.
- **Evidence.** Every fact has its source, a date and a "Keep in mind". Quotes under 15 words, attributed, never
  implying the person backs HI AI. Leave out people with a stake in AI (founders, investors, lab staff) or flag it;
  mark vendor studies as vendor. Background research: the voice page's Evidence section.

### Where it changes

- The name and wording are already on /join/, `src/data/pledge.json`, the kit and the social kits (see "We say HI AI and
  the supporter kit"); `tests/pledge.test.mjs` checks the banned words in pledge.json.
- On the live site, the owner went back to the skills wording (11 Dec 2026, evening: "go back to your skills, with AI
  support"). Wording 2 was live for about an hour that evening (merge 51bec4d, with 1e51676), then both were reverted,
  so the site is as it was at 55f51a6: headline "Your skills, supported by AI.", logo "human intelligence, with ai
  support", cards "Your skills" / "AI support". Don't move the site to the know-how wording again without the owner
  asking. The switch, if it's wanted later, is commit df3acaf (it adds `src/voice.js`, which holds the words in one
  place, and sizes the headline to its box so the longer line fits); its preview is
  https://claude.ai/artifact/H6aWnEyWYnEMC32QRzDwYX. /join/, `src/data/pledge.json` (the We say HI AI
  section), the supporter kit and the social kits went back too (the owner: "Yes, all of it"): heading "Your skills,
  supported by AI.", Now "Our skills lead. We use AI to support them.", Next "Skills that get sharper every year, AI
  skills included.", banners "My / Our skills, supported by AI."

## Layout

| Path | What |
|---|---|
| `index.html`, `how-it-works/`, `privacy/`, `404.html` | The pages (Vite multi-page). No inline styles or scripts: the CSP forbids them. |
| `mallorca/index.html` | A stub. The build makes the Mallorca edition from `index.html` (see "Local editions"). Edit `index.html`, not this. |
| `this-week/`, `podcasts/`, `videos/`, `try-it/`, `tools/`, `communities/`, `near-you/`, `our-promise/`, `good-to-know/` (and the same under `mallorca/`) | Stubs. The build makes each section page from `index.html` (see "Pages"). Edit `index.html`, not these. |
| `for/<slug>/` (and the same under `mallorca/`) | Stubs. The build makes each kind of work's page (see "Pages for each kind of work"). Edit `src/work.js` and its data, not these. |
| `src/pages.js`, `scripts/pages.mjs`, `src/data/pages.json` | The pages: which page each part is on and its address (`pageOf()`, `hrefFor()`), and at build time the home page (`homeFrom()`), each section page (`pageFrom()`) and each kind of work's page (`workFrom()`), used by `vite.config.js`. |
| `src/work.js`, `src/data/work.json` | The kinds of work: each one's page (`workLanding()`, `workSections()`, `workTools()`), its address (`workHref()`), its prompts (`workTries()`), the tools made for it (`roleTools()`) and the quick start under the headline (`kitHtml()`). Pure, shared by the build, `main.js` and the tests. |
| `src/match.js` | Matching content to a kind of work (`forWork()`): what's tagged with it (`roles`) first, then its world, newest first. Used for the stories, the reading list and the work pages. |
| `src/data/sources.json`, `scripts/refresh.mjs`, `docs/refresh.md` | The weekly refresh: the trusted sources per kind of work, the script that reads their feeds and reports what's stale (`content/inbox/<date>.json`, not committed), and the runbook the Sunday session follows (see "Keeping it current"). |
| `src/askwork.js` | "What's your work?": the pop-up the home page opens on a first visit (`mountWorkAsk()`), and the one value the visitor's device keeps (`keptWork()`, `keepWork()`, localStorage "hiaiWork"). The only file that touches localStorage. See "Your work, asked once and kept on this device". |
| `src/unfold.js`, `src/turn.js` | The header's wordmark unfolding into "human intelligence, with ai support", and the home page's headline turning through the kinds of work (`turnKinds()`, and `turnTo()`, which a pick calls). |
| `src/editions.js`, `scripts/editions.mjs` | Local editions: on the page (local-first order, place labels, which edition fits a place) and at build time (`applyEdition()`, used by `vite.config.js`). |
| `src/main.js` | Every page's behaviour: the home card (its sentence goes to the plan page), the weekly issue, reading list, local help, image slots, ad slots, the weekly email placeholder; it mounts Your apps and the plan page. |
| `src/planpage.js` | The plan page (`/plan/`): its sections (`planLanding()`, `planSections()`), the plan from the answers alone (`rulesHtml()`), the assistant's plan (`renderWritten()`, text only), and `mountPlanPage()`. |
| `src/plan/assist.js` | The plan assistant, pure: what a request may hold (`checkAssistRequest()`), ask or write (`stage()`), what Claude may build on (`grounding()`), the prompt and schema, and `readAssist()`, which checks every reply. |
| `src/ads.js` | The ad slots, pure: checks an ad (`problems()`), safe links (`linkKind()`), picks an ad per slot (`deal()`), writes its HTML (`adHtml()`). |
| `src/pro.js`, `src/data/pro.json`, `pro/` (and `mallorca/pro/`) | "I’m a pro: keep me in the know": one "Did you know" per AI release in the apps each kind of work uses (`proList()`, `proFor()`, `proCard()`, `proMini()`, `proSection()`). Its page is a stub like the others. See "Keep me in the know". |
| `src/images.js` | Image slots: builds the `<img>` with a srcset from `src/images/`, or a placeholder; fills the HTML's `data-img` slots. |
| `src/images/` | Self-hosted images, by folder: `stories/`, `feed/`, `roles/`, `sections/`, `ads/`. See its README. |
| `src/plan/engine.js` | The plan engine. Pure, shared by the pages and the assistant's server side, so the plan from the answers alone and the assistant's facts come from the same lists. |
| `src/plan/stack.js`, `src/data/stack.json` | Your apps: the stack for someone's work, place, apps (and which they pay for), budget and level (`checkStackAnswers()`, `buildStack()`), and the plan's card (`fromPlan()`, `planNote()`). Rules only, pure. Every feature and price with its maker's page, a date and a Keep in mind. |
| `src/yourapps.js` | The Your apps page (`appsLanding()`, `appsSections()`, `stackHtml()`, `offerHtml()`, `appsHref()`), the "Your apps" card at the end of every plan (`planCardHtml()`), and `mountYourApps()`, which `main.js` calls to fill the stack as people answer. |
| `src/plan/situation.js` | The home page's sentence, pure: the word list (`guessFromText()`) that reads it in the browser, which "This week" world and reading filter fit a plan, and `readSituation()`/`cleanWelcome()`, unused since `/api/situation` went. |
| `src/data/*.json` | Content: `roles` (12 roles), `options`, `guardrails`, `plan-copy`, `local` (help by place), `platforms` (links in the plan), `stories` (weekly issue), `feed` (reading list), `podcasts` (Have a listen), `communities` (Find your people), `ads` (ad slots), `section-images` (images for the fixed sections), `editions` (local editions). |
| `src/styles.css`, `src/fonts.js` | Styles (design tokens in `:root`) and self-hosted fonts (no Google requests): Figtree, Unbounded, Caveat (Space Mono is no longer loaded). |
| `src/font-fallbacks.css` | Stand-ins for Figtree while it loads (see "No jump when the fonts arrive"). Made by `scripts/font-fallbacks.mjs`; don't edit by hand. |
| `netlify/functions/assist.mts` | `POST /api/assist`: the plan page's assistant. |
| `netlify/functions/status.mts` | `GET /api/status`: what every page asks on load (are the AI calls on, and a place guess). Its own function so its limit is its own. |
| `netlify/lib/claude.mjs`, `meter.mjs`, `http.mjs` | Claude client and settings; the spend meter (Netlify Blobs), adapted from Shake It Local; the shared same-site/JSON/size checks. |
| `netlify/lib/counts.mjs`, `scripts/counts.mjs` | The daily counts of the assistant's plans (Netlify Blobs), and the owner's table of them. See "Counting (no cookies)". |
| `ai.config.json` | Model (`claude-haiku-5-5`, effort low), caps ($10/month shared, 25% a day, 2,000 plans, 4,000 situations and 3,000 assistant calls a day). |
| `site.config.json` | Operator name, contact email, domain. A production build fails while any is empty. |
| `scripts/` | `check-links.mjs`, `fake-anthropic.mjs` (free test double), `preview.sh`, `set-key.sh`, `follow.mjs` (the footer's Follow line), `layout-shift.mjs` and `font-fallbacks.mjs` (headless Chrome checks, sharing `serve-dist.mjs`). |
| `tests/` | Engine and situation tests, `/api/status` (`status.test.mjs`), the assistant (`assist.test.mjs`, and `assist-api.test.mjs` against the fake API), the daily counts (`counts.test.mjs`), a parity test against the prototype, ads (`ads.test.mjs`), images plus the CSP rules (`images.test.mjs`), local editions (`editions.test.mjs`), the pages and the kinds of work (`pages.test.mjs`), each kind of work's page and the quick start (`work.test.mjs`), the "What's your work?" pop-up and what the device keeps (`askwork.test.mjs`), podcasts (`podcasts.test.mjs`), communities plus the Follow line (`communities.test.mjs`) and the Figtree stand-ins (`fonts.test.mjs`). |

## Commands

- `npm test`: all tests (no network, no spend).
- `npm run build`: static site into `dist/`.
- `npm run links`: check every outside link. Exit 1 on dead links or links that now land on a home page.
- `npm run counts`: the daily counts on the live site, last 30 days (see "Counting (no cookies)").
- `node scripts/layout-shift.mjs` (after a build): how much `/` and `/mallorca/` move as they load, at 390 and 1440px, in
  headless Chrome with the live CSP. Exit 1 at 0.01 or more. `--font-delay=800` holds the fonts back like a slow
  connection; `--reduced-motion`; `--kept=hospitality` loads as a return visitor whose device kept that kind of work
  (without it, a first visit, with the pop-up open); or name the paths (`/privacy/`). Needs playwright-core (`PLAYWRIGHT_CORE`, by
  default the copy in launch-service's install UI) and Playwright's Chrome.
- In a git worktree, `netlify dev` builds the functions from the main checkout, not the worktree (seen 11 Dec 2026: a
  new function didn't load). Pass `--functions "$PWD/netlify/functions"` when previewing a worktree.
- Preview: start `hi-ai` with the preview tools (`~/Sites/.claude/launch.json`, port 4340). It builds, then serves
  `dist/` through `netlify dev` with the live headers and CSP, and the assistant answered by the fake API (sample
  replies built from the same checked lists). If another session already has 4340, the preview
  tools pass a free `PORT` and `scripts/preview.sh` moves the fake API (+58) and netlify's static server (-341) with it.
- `npm run dev`: Vite alone, for quick page edits (no API; the dev server's inline styles are fine there).

## Removed: `/api/plan` and `/api/situation` (11 Dec 2026)

The owner said yes to removing both once the plan page replaced them: `/api/plan` wrote the optional starter plan
from the answers sheet, and `/api/situation` read the home page's box with Claude. Gone with them: their tests, the
engine's `aiPrompt()` and `languageFor()`, `situationPrompt()`/`situationSchema()`, `acceptLanguages()`, the fake
API's plan stream and box replies, and the `maxTokens`, `dailyPlanCap`, `situationMaxTokens` and `dailySituationCap`
settings. `AI_DAILY_PLAN_CAP` and `AI_DAILY_SITUATION_CAP` may still be set in Netlify; they do nothing now and can be
deleted there. `readSituation()` and `cleanWelcome()` stay in `situation.js`, unused by the site, with their tests.

What still holds from them:
- Every page asks `GET /api/status` on load (`{live, place}`), a function of its own with a loose limit (120/min per
  IP). Netlify counts a rate limit per function, and while the check was `GET /api/plan` every page view used up one
  of the visitor's ten plan requests a minute (seen on live, 9 Dec 2026). Keep the on-load check off `/api/assist`;
  `tests/status.test.mjs` checks it, and that no page calls the removed paths.
- Env (Netlify, functions scope): `ANTHROPIC_API_KEY` (via `scripts/set-key.sh`), optional `AI_MODEL`,
  `AI_MONTHLY_CAP_USD`, `AI_DAILY_ASSIST_CAP`, `AI_OFF=1`. Netlify freezes these per deploy, so any change, the
  `AI_OFF=1` stop included, needs a redeploy (Deploys, Trigger deploy) before it does anything. `AI_DAILY_PLAN_CAP` and
  `AI_DAILY_SITUATION_CAP` belonged to the removed APIs and do nothing now.
- AI text is set with `textContent` only. Keep it that way.

## Counting (no cookies)

On 10 Dec 2026 the owner asked how to add analytics and agreed: count only what already reaches our own servers, with
nothing added to the pages, so the CSP and the no-cookie promise stay. Spain's AEPD allows some audience counting
without consent under conditions (its January 2024 guide); counting on the server avoids the question. The monthly
numbers are for the ad media kit (`docs/media-kit.md`, on the monetise branch), which needs audience figures before
ads can be sold. Built 11 Dec 2026.

- What's counted (`netlify/lib/counts.mjs`): one number a day per counter, in the Netlify Blobs store `counts`
  (previews, branch deploys and `netlify dev` use `counts-preview`, as the meter does), one JSON per month:
  `month/2026-12` → `{"2026-12-11": {"plans": 3, "changes": 1, "plansFailed": 1}}`. Days run midnight to midnight UTC.
  Counted by `/api/assist`, the plan page's assistant (until the plan page, by `/api/plan` and `/api/situation`; the
  owner asked on 11 Dec 2026 for the counts to move when those went).
  - `plans`: the assistant wrote a plan (its first version). `changes`: it rewrote one when the visitor asked.
  - `plansRefused`: a call turned away by the spend meter (a cap reached, or the meter unreadable).
  - `plansFailed`: a call to Claude went wrong (busy, a refusal, cut short, an unreadable reply), or the visitor left.
  - Refused and failed count calls, not plans (a plan takes up to five calls). A follow-up question isn't counted.
  - Days from before the plan page keep their numbers: `plans` were then the written starter plans, and
    `situations`, `situationsRefused`, `situationsFailed` the box. The table shows the box's columns only for days
    that have them.
  - Not counted: requests turned away at the door (other sites, bad JSON, the AI switched off), and Netlify's per-IP
    rate limit, which answers 429 before our function runs, so we never see those requests.
- What's never counted or kept: IP addresses, browser or user agent, country, text, answers, anything per visitor.
  No script, pixel or ping in the pages, no cookie, nothing stored on the device. A test checks the store holds only
  month keys, dates, counter names and whole numbers after calls carrying a typed goal.
- Blobs has no atomic add. Each count reads the month's JSON (a strong read, so not a cached copy) and writes it back
  only if its etag hasn't changed (compare-and-swap, as the meter does), retrying up to 6 times after a short random
  wait. Counts that arrive together all land; a burst that loses 6 races in a row, or Blobs being down, drops one. So
  the numbers can be a little low, never high. One key per event would never lose one, but it leaves a key per plan
  and needs a listing of thousands of keys to read a day.
- Never in the way: the function calls `tally()` without waiting and hand it to `context.waitUntil`; it gives up
  after 4 seconds and never throws. Logs name the counter only. `tests/counts.test.mjs` checks each outcome counts
  once, a hanging or failing store neither slows nor breaks a reply, and nothing in the function awaits a count.
- Reading them: `npm run counts` in this folder prints a table of the last 30 days, with totals (`--days 90`,
  `--to 2026-12-31`, `--preview`, `--json`). "·" means nothing was counted that day. It reads through the Netlify CLI
  (the motion-demos copy, or `NETLIFY_BIN`) with the owner's own sign-in: `netlify login` once, and run it in the
  hi-ai folder, which is linked to the wesayhiai project. No new secrets, env vars or public endpoint.
- The meter (`meter.mjs`, store `ai-meter`) still keeps its own totals for the caps; the counts are kept apart.
- Page views will come from Netlify's server-side Web Analytics once the owner switches it on (it's paid, so it's
  their call). It isn't on yet, so the privacy page mentions only the assistant's counts. When it goes on:
  check it counts on Netlify's servers with nothing added to the pages (a script would need the CSP and the privacy
  page changed), then add a line to the privacy page's "What we count", such as "Netlify, our host, also counts page
  views from the pages it sends; nothing runs on the page for it.", and change the page's date.

## The magazine layout (7 Dec 2026)

The owner asked for room for images and advertising, in a layout like moneysavingexpert.com (structure only:
nothing of theirs is copied). The top is unchanged: the unfolding line, "Your skills, supported by AI." and the box.
Since the "clean cards" pass (see "The look") the top of the home page sits full width above the column.

- Under the header, a light bar of section links. It's on every page. It shows every link (the owner, 9 Dec 2026,
  read the sideways-scrolling row as cropped): up to 640px a fixed three by three grid, which can't change rows when
  Figtree arrives; wider, one row, or two below about 880px.
- The page is a main column (`.col`) with a 300px rail of ads beside it from 1100px (`.rail`). Grids inside the column
  use container queries on the column's width, so they fit with or without the rail.
- Order: since 8 Dec 2026 the page reads as a story; see "The story order" below for the order and the two versions.
- Focused copy (the owner, 7 Dec 2026: "the landing paragraph is long, in fact there is a lot of copy. try a version
  that is more focused"): no label above the headline, a two-sentence lede, no three promises under the box, one-line
  section intros, shorter card text, and no "Your skills first. AI in support." section (its message is in "What is
  HI AI?" and the pledge). Keep new copy to that length: one idea per line, cut anything a card or heading already
  says.
- Section heads are `.sechead`: the h2 with the split-circle bullet, an optional "more" link (an outlined pill),
  then a `.dek` line. No rule across the column any more.
- Colours for the dark bands are tokens: `--band`, `--on-band`, `--band-muted`.

### Light only, and links in the plan (7 Dec 2026)

- The site is light whatever the device prefers (the owner's steer, and again on 8 Dec 2026: "light mode only", so
  the ink bands went white too). There is no dark palette any more: the claude.ai preview viewer sets
  `<html data-theme="dark">` when the app is dark, and the old `:root[data-theme="dark"]` rules turned previews dark
  (owner, 8 Dec 2026: "its still in dark mode"). Don't add rules keyed on `data-theme` or `prefers-color-scheme`.
  One `theme-color`.
- No highlighter bands behind text (the headline's "supported by AI." and the Start here questions): the owner
  read them as strike-throughs. Short rules, borders and sticker labels are fine.
- The plan from the quick questions links out, from `src/data/platforms.json`: each task links the official AI page
  of the tool they pay for, or ChatGPT, Claude and Gemini (alphabetical, no favourite) when its free way in names a
  general assistant. The privacy guardrail links the place's data-protection regulator; the US and "somewhere else"
  get none. Links show on the page only: "Copy my plan" and the AI's grounding are unchanged, so the prototype
  parity test still holds. Open every new link before adding it.

### The look (design refresh, 7 Dec 2026)

From the owner's design handover ("we say hiai", the event / Gen Z direction), applied as the owner asked: "subtle
and newsworthy with touches of the gen z style", plus an animated hiai sticker. The handover files themselves load
Google Fonts and use live text, so none are copied in; the marks are redrawn as inline SVG and CSS in the page's own
fonts.

- Brand rule: human = lime `#C6FF3D`, AI = violet `#7C5CFF`, never swapped. On light paper lime is only a fill
  (behind ink text), never text; "hi" is ink and "ai" violet. Links and small violet text use `--ai-ink` `#5B3DF0`.
  Pink `#FF5FA2` is for stickers only (the cursor beside the "hi" and "ai" keys).
- Type: Figtree is the main font, for headlines (weights 800-850) and everything you read (the owner, 7 Dec 2026: "a
  simpler main font, bold but more approachable"; it replaced Unbounded headlines and Space Grotesk body copy).
  Unbounded (`--brand`) is only for the brand marks: the wordmark, the roundel, the slogan and keycap stickers, the
  name tag's header and the ad badge. No mono font anywhere since 8 Dec 2026 (the owner: "change the mono font to
  this", pointing at a Figtree link, then "remove all mono font"): kickers, datelines and labels are Figtree too; Caveat only for "human" on the
  name tag sticker. No script font for words people read: "So what for you" and the footer sign-off, "Human made, AI
  supported." (the owner's wording, was "AI boosted"), are bold Figtree. Figtree ships Latin and Latin Extended only,
  so text in other scripts (a written plan in Russian, say) falls back to the system font.
- Calm by default: paper `#F6F6F3`, white cards with hairline edges, each section on a soft colour panel (see
  "Clean cards"). The Gen Z touches are accents: sticker labels
  (lime, ink edge, hard shadow, a slight tilt), the split circle as bullet, placeholder and ad badge, and three bold
  colour moments (the weekly email band, the lime We say HI AI card, the ink footer).
- In the plan, "Your skills" is a lime sticker and "AI support" a violet one, so the brand rule carries the meaning.
- The hero mark (`.hlogo`, inline SVG in the page's fonts) is the split circle ("hi" in ink on lime over "ai" in
  white on violet, as in the footer; the small ink "x" between them that the owner asked for on 8 Dec 2026 is gone
  for now, on every circle and in the kit: "remove the x on the logo for now", 10 Dec 2026; the favicon has no
  letters) with HUMAN INTELLIGENCE over the top in ink and ARTIFICIAL INTELLIGENCE
  under the bottom in violet, as free-standing words: no ring band, no die-cut edge (the owner, 7 Dec 2026: "the hi
  ai previous logo with the words around it, not in a container"; "SUPPORTED BY AI" underneath was tried and
  dropped the same day: "change the logo back to artificial intelligence"). With the unfolding wordmark
  it's the only place that spells out Human Intelligence; the page copy still says "your skills". It's tilted 6
  degrees and sits a little left of its column's centre (64px right margin on desktop, 34px on tablets). As the page
  opens the words turn once around the circle while the "hi" waves hello twice, all done within five seconds, and
  both again on hover. The owner asked for the pause button to go ("remove the logo animation player"), so the words
  no longer turn all the time: anything that moves for more than five seconds needs a pause control. The global
  reduced-motion rule stops it, leaving it still and complete. Under 680px the words would be unreadable; phones
  showed the tilted circle alone (72px) in the headline's top corner, beside the top line. In D, with nothing above
  the headline, phones don't show it at all (it would sit on "Your hospitality skills,").
  Keep any new motion to that standard.

### Clean cards (7 Dec 2026)

The owner sent a screenshot of an account home page they find "clean and clear" and asked for that feel, with room
for the Gen Z stickers. Only the layout and feel were taken: nothing of that site's logo, name, artwork or font.

- Light grey page, white cards, small rounded corners (`--r` 10px, `--r-lg` 12px, `--r-sm` 6px; halved from 20/24/12
  on 8 Dec 2026, the owner: "reduce rounded corner size on all containers"), thin edges, plenty of space, one solid
  button per card.
- The question box is one wide white bar with a solid "Get my plan" button.
- Each section in the column sits on its own soft panel, alternating violet `--sec-ai` and lime `--sec-hi` down the
  column (the owner, 7 Dec 2026: "add a bit more colour to the sections to help it be clearer"). It's done with
  `nth-of-type`, so ads in between and an edition's reordering keep the turn; the We say HI AI section keeps its own lime card. On
  phones the panels reach 8px further out. A grey third tint was tried and dropped as too flat.
- Gone since the story order (8 Dec 2026), kept here for the history: the start block (`#start`): a feature card (`.feat`: pill label, big heading, one black button, photo right) is the
  cover of this week's issue. Its heading and intro are `#issueTitle` / `#issueIntro` (moved out of `#weekly`), and
  its photo is the lead story's (`renderCover()` in `src/main.js`), so on the Mallorca edition it's the Balearic
  story's. Beside it, `.routes`: "Hi there / Where would you like to start?" with outlined rows (icon, label, chevron)
  to the plan, Simply put, This week and Help near you.
- Also gone (8 Dec 2026): "More ways to start" (`#ways`): three product cards (`.pcard`: coloured icon tile, title, two lines, a small lime
  tag, a black button).
- Folded into the pledge (8 Dec 2026), and `#about` now points at the pledge's text: "What is HI AI?" (`#about`,
  owner's request, 7 Dec 2026: "explains the pledge and goal"): a soft lime panel high on
  the page with the goal in a line and three cards: the goal (keep people's skills growing as AI gets better), what
  you get, and the pledge in one line ("starting with your skills first") with a "Read the pledge" button to
  `#pledge`. The section bar ends with a link to it on every page.
- "Have a listen" (`#listen`, owner's request: "free podcasts that have a take on ensuring skills and not replacing
  or relying on AI"): free episodes from `src/data/podcasts.json`, newest first, as cards with a headphones tile (no
  cover art: it isn't ours), the show and publisher, length and date, a summary, "So what for you", "Keep in mind"
  and one "Listen free" link. Every episode was checked on 7 Dec 2026 in Apple's public podcast directory
  (itunes.apple.com/search, which gives the exact title, date and length) and its link opened. Link the publisher's
  episode page where it opens for everyone; use the Apple Podcasts episode link (keep its `?i=` id) where the
  publisher's page blocks automated checks (APA and CIPD do). Never work round a site's bot check. Picks lean to
  well-known publishers (BBC, TED, public radio, professional bodies); no Spanish-language episode yet, as none found
  came from a publisher we could vouch for. `tests/podcasts.test.mjs` checks the fields, dates and order.
- Stickers are flat (no gloss or gradients; the owner: "go back to the flat sticker design"): a solid fill, a white
  or ink edge, a hard offset shadow, a slight tilt. Add one as `<span class="stk …" aria-hidden="true">` tucked into a
  card corner; the card must read the same without it. Today (since 8 Dec 2026): `.slogan` ("No slop. Just skills.")
  on the We say HI AI card, `.nametag` ("Hello, my name is human") on People like you, the "hi" and "ai" keys with a pink
  cursor in Try it's top corner. Icons that do a job (the podcast and group tiles) stay straight: only stickers tilt.
- Vite never inlines font files (`assetsInlineLimit` in `vite.config.js`): a data: font breaks the CSP.

### No jump when the fonts arrive (8 Dec 2026)

Phones jumped as the page loaded (a layout shift of 0.021, 0.048 with reduced motion; 0.002 to 0.022 on desktop):
the page first drew in the system font, then Figtree swapped in, the headline and the top line re-wrapped and
everything under them moved down. Now it's 0.0000 to 0.0003 on `/` and `/mallorca/`, even with the fonts held back.

- Until Figtree arrives, `--display` and `--body` draw in stand-ins (`src/font-fallbacks.css`): Arial (or Liberation
  Sans or Arimo, which share its widths) and then Roboto for Android, resized per weight band (`size-adjust`) to
  Figtree's widths, measured on the site's own text, with Figtree's ascent and descent. Plain `@font-face` with
  `local()`, so no download and the CSP holds. A device with neither falls to the system font, as before, and so does
  text in scripts Figtree lacks (the stand-ins share its `unicode-range`).
- Each page's head preloads Figtree's Latin file (20 KB, every weight; `preloadFont()` in `vite.config.js`), so it
  usually arrives before the first paint. The build stops if it can't find the file.
- A new Figtree weight in `styles.css` fails `tests/fonts.test.mjs` until it's measured: add it to `WEIGHTS` in
  `scripts/font-fallbacks.mjs`, then `npm run build && node scripts/font-fallbacks.mjs`. Do the same after a Figtree
  update. It needs Arial and Roboto on the machine (this Mac has both).
- Unbounded and Caveat have no stand-ins: they're in the wordmark, the hero mark (SVG) and stickers, which don't
  push anything when they swap (measured 0.0001). Space Mono isn't loaded any more (no mono font, 8 Dec 2026).
- Merged into version D on 8 Dec 2026 (the owner: "Yes, merge it"), after the pages for each kind of work showed the
  same jump on phones at 390px.
- Not fonts: the unfolding top line moves its own letters on purpose, about 0.026 on phones and 0.004 on desktop as
  it first opens, 1.1 s in. `layout-shift.mjs` reports it as "later"; with reduced motion it's 0.
- D: the unfolding wordmark lies over the plain one, so it moves nothing whatever the fonts (the header is 67px open
  or folded, at every width). The turning headline (always two lines), the pills' rows and the dashboard's top come
  out the same with the web fonts and with them blocked, checked at every 5px from 320 to 1,700px.

### Images

- Every image lives in `src/images/<folder>/` and is named in the JSON with alt text, as an `images` list (the first
  one shows): `"images": [{"src": "stories/slop-word.jpg", "alt": "…", "credit": "Photo: …"}]`.
  - Stories: `src/data/stories.json`; reading list: `src/data/feed.json`; roles: `src/data/roles.json` (shown beside
    the plan's summary); the fixed sections: `src/data/section-images.json`, keyed by the `data-img` slot in
    `index.html` (`plain-what`, `try-1`, `local`, `help-learn`, `newsletter`, `pledge` …).
- The build (vite-imagetools, `src/images.js`) makes WebP at 400, 800 and 1200px with a srcset, and strips EXIF and
  location data. Add the best original you have, at least 1200px wide.
- Slots crop a photo to their shape from the middle. Add `"focus": "left"` (or `right`, `top`, `bottom`) to keep that
  side in view. Log every image that isn't ours, with its source and licence, in `src/images/README.md`.
- Every slot has a fixed shape (`.media.r16x9`, `r4x3`, `r3x2`, `r1x1`), so nothing moves when an image arrives. With
  no image, it shows a placeholder in the site's colours (dot grid and the split circle), hidden from
  screen readers. `tone-blue|sun|human|ink` tints it.
- No story or reading card goes without a photo (the owner, 11 Dec 2026). A card with no `images` of its own shows the
  photo of the first of its `roles` that has one (`roles.json` `images`, the CC0 work photos), with that photo's alt
  text and credit, in the same slot shape: `cardImages()` in `src/match.js`, used by the home page's stories, the
  dashboard's READ carousel, the work pages' This week, the reading list and every edition. `npm test` checks every
  story and reading item resolves to a real file with alt text, so a new one needs its own photo or `roles`. The
  Sunday refresh still looks for a fitting CC0 photo first; the fallback is the safety net. Since 11 Dec 2026 every
  story has its own (the last 15 are StockSnap and Flickr CC0, logged in `src/images/README.md`).
- Only real photos we have rights to, or illustrations that are clearly illustrations. No stock or AI-made pictures
  passed off as real photos. `npm test` checks every image has a file and alt text, and that the slots in the HTML
  match `section-images.json`.

### Ads

- Slots are in `index.html` as `<div class="ad KIND" data-slot="KIND">`, each with the "Advertisement" label and a
  box of the exact standard size: `leaderboard` (728×90, and 320×100 below 768px), `box` (300×250), `tall` (300×600,
  rail only). Desktop shows the leaderboard and three in the rail (box, sticky tall, sticky box); phones and tablets
  show the leaderboard and two boxes between sections (`.ad.inline`, hidden once the rail shows).
- They are filled from `src/data/ads.json` by `src/ads.js`. Paid ads go before house ads; no ad repeats on a page
  until there are more slots than ads; the label adds who it's from ("Advertisement · Sponsor"). Every ad link gets
  `rel="sponsored noopener"`; other sites open in a new tab. Links may only be `#section`, `/page/` or `https://`.
- House ads (what ships now) are words only, in the site's colours, pointing at our own sections:
  `{"id", "sponsor": "HI AI", "link": "#try", "tone": "blue|sun|ink|human", "headline", "text", "cta", "images": {}}`.
- A direct-sold ad is images, one per size it should show in, put in `src/images/ads/` at twice the slot size
  (1456×180, 640×200, 600×500, 600×1200), plus alt text and the sponsor's name. `from`/`until` (ISO dates, both days
  count) are optional. A leaderboard ad needs both 728×90 and 320×100.
  `{"id": "acme-jan", "sponsor": "Acme Training", "link": "https://…", "alt": "Acme Training: AI basics course",
  "images": {"728x90": "ads/acme-728x90.png", "320x100": "ads/acme-320x100.png", "300x250": "ads/acme-300x250.png"},
  "from": "2027-01-01", "until": "2027-01-31"}`
- No ad network and no third-party script. AdSense and similar networks need a GDPR cookie consent banner (the owner
  is in Spain), a looser CSP (scripts, frames and images from their domains) and a new privacy page, and they track
  visitors, which cuts against the "no cookies" promise. The owner chose direct-sold ads only for now (7 Dec 2026);
  ask before adding a network.
- The privacy page has an "Ads" paragraph saying the ads are self-hosted and track no one. Change it if that changes.

### The weekly email

- A band (`#newsletter`) with an email field and a "Sign me up" button, as a placeholder: the mailing service isn't
  chosen. It is deliberately not a `<form>` and the button is `type="button"`, so nothing can be sent, with or
  without JavaScript; pressing it says "Not open yet, so nothing was sent." (a test checks this). When the service
  is chosen: double opt-in, a privacy page section, and the CSP's `form-action`/`connect-src` if it posts elsewhere.

## The story order (8 Dec 2026)

The owner: "I think there could be a tighter flow of content, more inspirational. Could we start with the pledge or
the sectors and inspire and encourage use." The page under the box now reads as a story that pulls you in and ends
in a first step, with reference material at the end. Two versions were built for the owner to pick from:

- **A, pledge first:** hero (with the three quick picks), the pledge (a promise), People like you, then the column:
  Try it, Videos, This week, the weekly email band, Find your people, Help near you, Good to know (Questions, Simply
  put, Have a listen, More to read, Courses and official help).
- **B, people first:** hero, People like you, then the column: Try it, Videos, This week, the weekly email band, Find
  your people, Help near you, the pledge, Good to know (as A).
- **C, three steps:** B's order under a different landing (owner, 8 Dec 2026: "a more dynamic landing, just a
  field, work, then career stage then use"). No dropdowns: one card asks one thing at a time. Step 1 is the box,
  "What's your work?" with a Next button; step 2 "Where are you in your work?" (starting out or a student; working,
  in a job or freelance; running a business or a team); step 3 "How much do you use AI?" (not tried it yet; dabbled
  a bit; use it most weeks). The last answer reads the sentence (the AI if it's on, else the word list in the
  browser, `finishSteps()` in `src/main.js`), and the step answers win for stage and AI use; a sentence that names
  no work gets "Something else". Then the reply and the plan show and the page shapes itself as with the picks. All
  four states share one grid cell (`.stepcells`), the hidden ones `inert`, so the card keeps its height. Back on
  steps 2 and 3, "Start again" at the end; every "Tell us your situation" button goes back to step 1. The example
  chips stay under the field (the local editions rewrite them), and "Rather pick from a list?" goes.
- **D, a compact dashboard:** C's step card under a dashboard (owner, 8 Dec 2026: "a simpler flow and links to
  page content, a bit more of a compact dashboard, news carousel, podcast and YouTube containers, LISTEN WATCH TRY,
  use the field container from C, remove the job examples, light mode only"; then "a latest tools section with an
  independent review, state somewhere that nothing is sponsored"). In `#dash` (`.dash`, `src/main.js` "the
  dashboard"): the step card with no example chips (the status line inside it) and four links into the page under it.
  The step card is violet with white type and a lime Next, and its heading says what you get, "Get a free plan to
  support your skills with AI." (the owner, 8 Dec 2026: "simplify this… maybe a colour", then that line); the
  question it asks is in the label for screen readers, "1 of 3" too, and the dots alone show the step. Beside READ
  the heading stays at the top and the field sits at the foot
  (People like you, Find your people, Help near you, We say HI AI, once called Our promise); READ beside them, this week's stories as a carousel
  (it moves on its own, see below; nearby stories first on an edition, then your world's); then LISTEN (three
  newest episodes), WATCH (the five courses, in the videos section's order) and TRY (the three prompts one at a time,
  "Another one" and Copy); then TOOLS, a card per tool that jumps to its review. Every tile links to its full
  section. Lists sit in boxes of fixed size (rows of fixed height, clamped lines, a minimum the cards never pass), so
  nothing moves as they fill; `tests/dashboard.test.mjs` checks the shape. Under it: the weekly email band, then the
  column in the tiles' order (This week, Have a listen, Videos, Try it, Latest AI tools), Find your people, Help near
  you, the pledge, Good to know (Questions, Simply put, More to read, Courses and official help). The bar has nine
  stops in that order. The email band, footer and plan summary are white now (`--band` is light). Since the pages
  (see "Pages"), that column is in `index.html` only: the built home page stops after the weekly email, and each tile,
  link and bar stop goes to its own page.
- D, second round (owner, 8 Dec 2026: "the news should have the images, the tools should have the icons of the
  tools, remove the whatever your work plan, have the newsletter container"): People like you ("Whatever your work,
  your skills lead.") is gone from D, and the weekly email band sits in its place; the step card's first link is
  "Weekly email". Each READ card leads with its story's photo in a box of fixed height (150px, 120px from 1000px
  where the step card stretches to READ's height). Each tool shows its maker's icon (`src/images/tools/<slug>.png`,
  taken from the maker's own site with the owner's OK; one 64px WebP each via `toolIconHtml()` in `src/images.js`,
  kept out of the photo glob). A new tool needs its icon file: `tests/tools.test.mjs` checks.
- D, READ moves on its own (owner, 8 Dec 2026: "remove this, have the carousel move through the news", about the
  arrows and the "1 / 15" count): no arrows or count. `autoDNews()` moves one card every 6 seconds and back to the
  first after the last; it waits while the pointer or focus is on the tile, while it's off screen or the tab is
  hidden, stops for good once someone swipes, scrolls, clicks or types in it, and doesn't move at all for reduced
  motion (they can still swipe).
- D, the kinds of work (owner, 8 Dec 2026: "have the industries under the headline, instead of the subcopy, when
  clicked the content is tailored to that profession, broadly for now"): the line under the headline is gone; in its
  place "Your work" and a pill per role in `roles.json` but "Something else" (short labels: Creative, Media,
  Writing, Software… Project management). Creative was Design (the owner, 8 Dec 2026: "add project management, add
  creative and then specify more on the page, so design, art direction, copy writing etc"): the same role key
  (`designer`, so kept choices and plans still work), now "Designer or creative", and its page lists the crafts
  inside it. Project management is a new role (`projects`, "Project manager or producer"), after Admin. Picking one (`pickWork()` in `src/main.js`) puts that work's world first in READ (and This
  week's "Pick your world"), its reading-list filter, two prompts from its first two tasks at the front of TRY, and
  sets the question sheet's kind of work; the line under the pills says so. Picking it again goes back to everyone.
  The choice lasts the visit (`sessionStorage` "hiaiWork"), so the section pages follow it; a plan from the box or
  sheet presses its role's pill. Since 11 Dec 2026 a pick on the pills (or in the pop-up) also stays on the device, so
  the next visit starts tailored (see "Your work, asked once and kept on this device"). Small pills (the owner, 8 Dec 2026: "make the pills smaller": 32px, 13.5px type).
  They wrap at every width (the owner, 9 Dec 2026: "these elements are cropped on mobile"; they were one row to swipe
  under 1000px): four rows on a phone, at 30px and 13px type under 600px. A wrap can change rows when Figtree
  arrives, only in a few narrow bands (335–339, 441–443, 596–599, 637–641, 706–707 and 875–879px), none of them a
  common screen width; recheck with a stand-in sweep after changing the pills. An edition's `lede` now has nowhere to go
  (applyEdition skips it when the page has none); it's kept for the earlier versions.
- D, the quick start (owner, 8 Dec 2026: "i feel like the tailored plan is lost, something that quickly adds value…
  just need an industry and there is an industry specific page"): a click on a pill also opens `#kit` under the pills
  (`kitHtml()` in `src/work.js`): the work's first task and what stays yours as "Your skills", then "AI support"
  (skills first, as everywhere: the owner, 8 Dec 2026: "you skills should be first"), the
  work's own watch-out, and "Everything for design · Open it" to its page. The pick also stops the headline on that
  work ("Your design skills,"). Four across from 1000px, two by two from
  600px, and on phones the three cards swipe with the page link as a bar under them. It opens only on a click, never
  for a choice kept from earlier, so nothing moves while the page loads: then the line under the pills offers
  "Quick start" and "Change". Not a pop-up: it stays in the page.
- Latest AI tools, reviewed (`#latest-tools`; `#tools` is the question sheet's chips): `src/data/tools.json`, in
  alphabetical order, each with what's new (linked to the maker's announcement), the price as the maker's page showed
  it (and where), good for, watch for, what stays yours, our take and one independent review (outlet, date, rating if
  any, gist, link). Our take is written from the maker's pages and that review: we don't claim hands-on testing.
  "Nothing here is sponsored" sits in the section and in every page's footer (`.indep`): no tool maker pays to be
  reviewed or listed, no affiliate links, ads marked and kept apart. Keep that true: `tests/tools.test.mjs` rejects
  tracking or affiliate codes in links and a review on the maker's own site. Recheck prices and versions before each
  refresh, and change `checked`. A date may be a month alone ("2026-11") when the source gives no day; it shows as
  "Nov 2026". 28 tools (9 Dec 2026): the six assistants anyone can use, and two or three for each kind of work
  (`tests/work.test.mjs` checks the count). Each needs an independent review: tools with none found (Zapier, 15Five)
  were left out rather than listed without one. Shopify was left out too: it's for shops, not hospitality.
- The local editions' example chips are optional now (`applyEdition()` skips them when the page has none), so
  `examples` in `editions.json` only fills the chips on a page that has them.
- On the branch the versions are stacked: A, then B's order, then C's landing, then D's dashboard (the tip). Revert
  D to go with C; D and C for B; D, C and B's order for A.

What changed, in both:

- Cut as repeats: the start block (feature card plus "Where would you like to start?" routes), "More ways to start",
  "How it works" (`#how`) and "Who it's for" (`#who`). The routes and cards only pointed at sections; the three steps
  and the audiences are now one line and two links in People like you's closing card, which also links
  /how-it-works/.
- "What is HI AI?" is part of the We say HI AI section (once the pledge): pill "We say HI AI", the heading "Your
  skills, supported by AI.", the spine, the why, Now and Next (see "We say HI AI and the supporter kit"),
  then what you get. `#about` is that section's text, so old links land there. "Why this matters now" (`#signals`) is the end of the reading list (`#news`).
- The issue's number, headline and intro sit in a small editor's note at the top of This week (`.wnote`), since the
  feature card has gone.
- People like you (`#people`, `.people`): six kinds of work (café, bar or shop; a trade; designer; teacher or
  trainer; bookkeeper or accountant; team lead or manager), each card "Your skills" then "AI support" (shortened from
  the tasks in `roles.json`) and a "Get my plan" button that opens the question sheet with that role picked
  (`data-role`, in `src/main.js`). The last card, "Don't see your work?", sends everyone else to the box, with links to
  plans for starting out and for a team. On phones the six cards are a row you swipe. Each card is
  `position:relative` so its hidden button words stay inside that row (without it the page scrolled sideways).
- Good to know (`#more`, `.gtk`): a big heading, a line and links to each reference section. It's a `div`, not a
  section, so the panel colours keep alternating.
- Long lists show their first few and a "Show all" button (`clip()` in `src/main.js`): stories 5 (3 on phones),
  podcasts 4, reading list 4, communities the spotlight and 3. The button's space is in the HTML, so nothing jumps.
  `[hidden]{display:none!important}` in the CSS makes `hidden` win over a card's own `display`: before it, hidden
  community cards still showed and "Show all groups" did nothing.
- Stickers moved with their sections: the slogan to the pledge card (now We say HI AI), the name tag to People like you, the hi/ai keys
  to Try it (from a 640px column).
- Column panels now start on lime (`nth-of-type(odd)`), so Try it differs from the violet People like you above it.
- The section bar has eight stops in page order (A: Our promise, People like you, Try it, Videos, This week,
  Communities, Near you, Good to know; B moves Our promise after Near you), on every page. On an edition the bar follows the edition's
  own order (`applyEdition()` sorts the links by where their section now sits), and a test checks the bar is in page
  order on the home page and every edition.
- Page length at 1440px went from about 24,900px to 14,800px, and on a 390px phone from about 47,700px to 24,500px.
- Copy: "Try one now. It takes ten minutes.", "Whatever your work, your skills lead.", "Courses and official help",
  shorter Find your people and Help near you lines.
- Three quick picks (`.picks`, owner's request, 8 Dec 2026: "define industry and career stage and AI literacy first
  when landing"): under the lede and above the box, "My work" (the roles in `roles.json`), "Where I am" (the
  audiences) and "AI so far" (the experience levels), each a plain dropdown. A pick fills the same answer in the
  question sheet and at once puts that kind of work first in People like you (ringed, "Your kind of work"), sets the
  videos' note and order, and picks This week's world and the reading-list filter (`tailor()`). Nothing is sent, and
  the line under them keeps its height, so the box never moves (checked: same position before and after). After the
  box or the sheet, `syncPicks()` writes what was settled back into the picks. Inline on purpose, not a pop-up on
  landing: the box stays near the top and nothing blocks the page.
- From zero to confident, on video (`#learn`, owner's request, 8 Dec 2026: "links to zero to hero AI YouTube content
  for the main AI platforms"), after Try it: free YouTube courses from `src/data/videos.json`. A wide card for anyone
  starting from zero (Google AI Essentials), then one course per assistant from the company that makes it, in
  alphabetical order: ChatGPT (OpenAI Academy), Claude (Anthropic's AI Fluency course: there's no official Claude
  basics playlist on YouTube), Copilot (Microsoft 365 Copilot Training, an hour per kind of job) and Gemini (Grow with
  Google's Make AI Work for You). "AI so far" sets the note; "Use it most weeks" moves the basics to the end. Official
  channels only, no creator channels or affiliate links, and each playlist was opened and its owner, title, count and
  lengths read on 8 Dec 2026. We link out and embed nothing, so nothing from YouTube loads on the page.
  `tests/videos.test.mjs` checks the fields, the playlist links, the order and that nothing is embedded.
- Video thumbnails (owner, 12 Dec 2026: "can the videos have image thumbnails"): every course card on `/videos/` leads
  with its playlist's own YouTube thumbnail in a 16:9 box, with a small lime play mark (bottom left) and the course's
  short `time` ("1 h 40 min", "13 videos") in the corner; the wide basics card puts it on the left from a 600px
  column. The thumbnail is a link to the playlist (out of the tab order: the "Watch on YouTube" button goes to the same
  place) and its alt text says what the thumbnail shows. WATCH rows on the home page lead with the same thumbnail at
  64 by 36, with empty alt (the row's words name the course). Nothing is embedded and nothing loads from YouTube:
  `scripts/video-thumbs.mjs` asks YouTube's oEmbed endpoint for the video each playlist opens with, downloads its
  1280x720 thumbnail (maxresdefault, else hq720: both 16:9 with no black bars, so nothing is cropped) into
  `src/images/videos/`, and records `images` and `thumb` (`video`, `fetched`) in `videos.json`; the build makes 160,
  320 and 640px WebP (`THUMBS` in `src/images.js`). YouTube's developer policies ask that stored data is refreshed or
  deleted within 30 days, so the weekly refresh runs the script every Sunday (`docs/refresh.md`, step 6), the script
  deletes a thumbnail it couldn't refresh for 30 days and any file no course uses, and `refresh.mjs` reports when
  they're due. A course with no thumbnail shows the photo of its `fallback` kind of work (`videoImages()` in
  `src/match.js`). A new picture needs alt text written by hand after looking at it: `npm test` fails on the script's
  stand-in. The privacy page has a Videos paragraph linking YouTube's terms and Google's privacy policy, and the
  section's footer says the thumbnails are YouTube's. They aren't CC0: they're logged apart in `src/images/README.md`.

## Pages (8 Dec 2026)

The owner: "the dashboard links should lead to pages not linked down the page, pages with a landing section". Each
dashboard tile and section-bar stop has its own page: `/this-week/`, `/podcasts/`, `/videos/`, `/try-it/`, `/tools/`,
`/communities/`, `/near-you/`, `/our-promise/`, `/good-to-know/`, and the same under each edition
(`/mallorca/this-week/`…).

- `index.html` still holds every section: it's the one source. The build (`vite.config.js`, `madePages()`) cuts each
  page from it: `homeFrom()` keeps the headline, the dashboard, the plan, the weekly email and one ad (the try prompts
  stay as a `<template>` for TRY); `pageFrom()` makes a landing (the tile's pill, an h1, a line, and the split circle),
  then the page's sections with the leaderboard, an inline ad and the rail, then the plan and the weekly email. An
  edition's changes go in first. Each page's `<html>` has `data-page`.
- The landing's h1 and line come from the first section's own heading and line, which then leave the section so
  they aren't said twice; We say HI AI (`our-promise`) sets `h1` and `lede` in `pages.json`; Good to know takes its index (`head`).
- Links: the section bar goes to the pages (the one you're on marked `aria-current`); any other `href="#id"
  data-go="id"` link whose part isn't on the page goes to the page it's on (`hrefFor()`), and a link to nowhere stops
  the build. Links the script writes (the tools strip, the plan, the reply, the ads) do the same (`goAttrs()`,
  `pointLinks()`). The footer's editions link to the same page in each edition. A tool's review is `#review-<slug>`
  (`tool-<slug>` is the sheet's checkboxes). The other pages' bars link to the pages too.
- `src/main.js` runs on every page; each part does nothing when it isn't there. "Tell us your situation" off the home
  page goes to `/#ask` (or the edition's), which puts the cursor in the box once the browser's own jump is done.
- A section page's lists are near the top, so the parts under the landing stay hidden (`visibility`) until
  `main.js` has filled them (`data-ready` on `<html>`), or two seconds if it fails; only where scripts run
  (`@media (scripting:enabled)`). Load shift is under 0.025 on every page at 1440, 820, 390 and 360px.
- House ads never point at the page you're on.
- Adding a page: an entry in `pages.json`, stubs at `<key>/index.html` and `<edition>/<key>/index.html`, its section
  in `index.html` with a bar link. `tests/pages.test.mjs` checks the stubs, the bar, every link and every page.
- Previews as a Claude artifact: `PREVIEW_LINKS=1 npx vite build --base ./ …` makes links between pages relative
  (`relativeHref()`), since the artifact viewer can't follow links from the site's root. Never set on Netlify.

## Pages for each kind of work (8 Dec 2026)

The owner: "just need an industry and there is an industry specific page, best tools, news, guard rails etc". Each
pill under the headline has a page: `/for/creative/` (was `/for/design/` until 8 Dec 2026), `/for/media/` (was
"Photo and video", renamed Media on 8 Dec 2026), `/for/writing/`, `/for/software/`, `/for/finance/`,
`/for/teaching/`, `/for/trades/`, `/for/hospitality/`, `/for/admin/`, `/for/project-management/` (new on 8 Dec
2026), `/for/sales-and-support/`, `/for/managing-people/`, and the same under each edition. A new kind of work
needs its role in `roles.json` (the parity test only picks the prototype's roles, so it needs no change there), its
entry in `work.json`, its pill and turning word in `index.html`, its stubs and its words in `ROLE_WORDS`
(`src/plan/situation.js`).

- Each kind of work has six jobs in `roles.json`, named as people in that work would ("Month-end bank
  reconciliations", "Quotes from your site notes and photos", "Report comments and feedback"; the owner, 9 Dec 2026:
  "much more relatable, much more refined to the roles"). Each has `example`, a ready prompt with [brackets] to fill,
  which the plan shows under the task with a Copy button, the quick start shows for the first job, TRY shows for the
  first three and the page shows for all six. The plan still picks four by time sink. The parity test swaps
  `roles.json` into the prototype before comparing, so the prototype stays the reference for ranking, tools,
  guardrails, weeks and local help, not for the jobs' words.
- Each job's `craft` is its "Your skills" line: what someone is good at in that job and what clients, guests or the
  team value them for ("A nose for the line that doesn’t add up, and a sign-off clients can rely on."), never a list
  of duties (the owner, 12 Dec 2026: the old lines were "really mundane"; they picked the direction from the preview
  https://claude.ai/artifact/EcsAUehBNxVz2UeYHeqjrQ, "Yes, do them all"). Show it, don't announce it: a moment of the
  skill, not praise. Each is a phrase that reads after the "Your skills" label and after "Stays yours:" (the page's
  prompts lowercase its first letter), up to 90 characters so the quick start's card never grows, with people as the
  subject and safety kept as part of the skill where it matters (allergy answers, certifying work, checking facts,
  names out of AI apps). The same goes for each kind of work's own `craft` (under its page's heading, then "That
  stays yours.", and the plan's "Your craft") and Creative's `disciplines` skills. `tests/work.test.mjs` checks all
  of them for length, full stop, curly apostrophes and the banned words (tool, partner, coach, know-how, will).
- No job title, AI line or free way in makes AI a person (the owner, 12 Dec 2026, "Yes, rename them"): "A practice
  partner for learners" is "Practice questions for learners", "An honest editor for your drafts" is "Honest notes on
  your drafts", "A patient tutor for any new skill" is "Learn any new skill, step by step", and the free ways in no
  longer call a free assistant "a study partner" or "a patient tutor". A ready prompt may still ask an assistant to
  act a part ("Act as a patient tutor for…"). `tests/work.test.mjs` checks titles, AI lines and free ways in for
  partner, tutor, coach, teammate and sidekick.
- `src/data/work.json` adds to `roles.json`: the page's slug, the pill's words, the word in the heading ("Your
  <skills> skills, supported by AI.", and in the home page's turning headline unless `word` is shorter), the
  stories' world that goes first, three guardrail keys from
  `guardrails.json`, and one watch-out of its own (true for that work anywhere, naming no product). Its keys are
  `roles.json`'s but "other", in the pills' order; the test checks the pills' words match. Optional `disciplines`
  (Creative only: Design, Art direction, Copywriting, Illustration, Motion, Brand and strategy), each split into
  your skills and AI support, make an "Every creative craft" section first on that page, with its own landing link.
  `week`: three moments from a real week in that work ("Monday: 140 bank lines from month end that don’t match yet"),
  shown above its jobs. `others`: real, published examples of people or teams in that work using AI (who, what, what
  stayed theirs, the source, its link and date), for "How others in … use it"; never an invented person or quote.
- Its photo is `roles.json`'s `images` (CC0, in `src/images/roles/`): beside the landing's heading (slot
  `data-img="role-<key>"`, filled by `main.js`, with the split circle on its corner), on top of the quick start's
  link to the page (no credit there: the strip is too short; the work page credits it), and beside the plan's summary.
  The 12 (9 Dec 2026) are StockSnap CC0 or Wikimedia Commons public domain, each with a row in `src/images/README.md`.
  Weak spots to replace when better CC0 photos turn up: teaching (adult workshops, not a classroom) and sales and
  support (a government contact centre; the other two support photos are 2003 and 2008 FEMA shots).
- Tools made for a kind of work carry `roles` in `tools.json` (the six assistants anyone can use have none, and
  `suite` says which kind of tool a task names they stand for: Copilot for `m365`…). The work page's Tools section
  shows them first, the quick start names them, the dashboard's strip puts them before the assistants, and the
  tools page groups every tool by the kind of work it's for, the visitor's own first.
- The page (`workFrom()` in `scripts/pages.mjs`, the parts from `src/work.js`): a landing (heading, the role's craft,
  links to the sections; no switcher to the other kinds of work, the owner: "remove this from the landing of the
  individual sector pages"), then Where AI can help (a week in the work as three lines, then the six jobs as one
  table, a row each: the job, what your skills bring, where AI supports it with its free way in under it; the column
  labels once at the top, and on each row for screen readers and where the column is under 680px and rows stack;
  the owner, 11 Dec 2026: "simplify the where ai can help section without losing the detail"; it was a card a job),
  Tools worth knowing (each paid tool the tasks name, in
  alphabetical order, with what to use it for, its official page and our review where there is one, then the free
  assistants), This week (that work's own stories first, newest first, at least four and up to six, filled by
  `main.js` with their photos and dates, and "Updated …" from the data), How others in … use it, Guardrails (the
  watch-out, then the three) and a prompt for each job, with "Tell us your situation" for the full plan. The ads
  stay on the right (the owner, 11 Dec 2026: "keep the ads to the right"): no strip across the top of the column
  (`laidOut(…, { top: false })`), the rail beside the page from 1100px, and below that one box at the end of the
  page. Plan and weekly email as on the other pages. Everything comes from data that's already checked.
- `<html>` has `data-page="for/<slug>"` (two folders down, which `main.js` uses for relative links) and
  `data-kind="<role>"`. Never `data-work` there: the pills are found by `[data-work]`, and an `<html data-work>`
  caught every click on the page. Arriving on a work page makes that work the visit's choice.
- Load shift: the longer headings moved 0.05 to 0.11 at 390px when Figtree arrived, until the font fix (Figtree's
  stand-ins and the preload, "No jump when the fonts arrive") was merged in. Now every page is under 0.021 at 1440,
  820, 390 and 360px; what's left on the home page is the top line unfolding, on purpose. Since 8 Dec 2026
  "supported by AI." has its own line in these headings, as on the home page: "Your creative skills, supported by
  AI." sat on the edge of one line at 1440px and wrapped once Figtree arrived (0.048). Swept every 5px, a few
  widths still wrap differently in the stand-ins; of the common phone and desktop widths only Hospitality at 360px and
  Managing people at 390/393px, as before.

## The plan page and its assistant (11 Dec 2026)

The owner: "THE GET A FREE PLAN IS PRETTY GENERIC, especially if you use ai alot. it needs a specific plan page too
the drop down is confusing. I think there should maybe be some ai assistant for the plan page for more unique
answers". Proposed in the private artifact 2bmB7vzLGy43vmeKT3uKZL; built on branch `claude/plan-page` (on Your apps,
`claude/your-apps-3d0714`, with "In the know" merged), rebased on `main` b469567 on 11 Dec 2026 once E, Your apps,
In the know, the counters and the round logo were live. Not live: it waits for the owner's yes.

Owner's answers, 11 Dec 2026: `/api/plan` and `/api/situation` removed (see "Removed"); "Most weeks, in my work" kept;
the 3,000-calls-a-day cap kept; the daily counts moved into `/api/assist` (see "Counting"); "I work in" under Help
near you made buttons (the seven places from `local.json`, written into `index.html` so nothing moves on load; no
dropdown is left on the site, `pages.test.mjs` checks it); the assistant's wording sent to the tone session for a
voice read, whose 14 changes are applied (the assistant's opening line, VOICE and FACTS rules, the intro, skills and
pro checkpoint, the heading "A plan for your week, built on what you already do well.", Q2's middle line, Q4's
placeholder, two error lines, and "Choose the apps for this plan"; the "Your skills" / "AI support" labels stay
until the owner's skills wording goes live as its own change). The privacy and How this works pages now describe the plan page and the assistant instead of the box and
the starter plan. Still to check once live: page descriptions that say "Tell us your situation", and where else to
link Your apps.

- `/plan/` (and `/mallorca/plan/`): its own page, made by `planFrom()` in `scripts/pages.mjs` like Your apps. Its
  first section's id is `plan`, so `#plan` from anywhere (`src/pages.js`) goes there. Ways in: the home card (Next
  keeps the sentence in `sessionStorage` under `hiaiPlanText` for the plan page to read once, never in the address),
  "Get my free plan" under Questions people ask, the nudge, the house ad, a button at the top and the foot of every
  work page, and the old `/#get-plan` link.
- Four questions, all buttons (no `<select>` on the page or on Your apps; a test checks): your work (the pills' own
  words, plus Something else) and whether you work, are starting out or run a business (then team size); how much
  you use AI now (the plain answers; new, novice and pro stay internal); which apps you use, with "I pay for it", and
  what you'd spend on top (`stack.json` budgets); what you want to get done first, with E's six jobs for the work as
  ideas that fill it and put that job first. Where they work shows as a line with Change. The sentence from the card
  is read with the word list in the browser and picks what it can; a line says what it picked.
- "Make my plan" shows the plan from the answers alone at once (`rulesHtml()`: E's jobs, prompts, guardrails, four
  weeks, help near you and the Your apps card). Then, if `/api/status` says the AI is on, the assistant asks one
  follow-up (new) or two (novice and pro may write after one), with tap answers and a box, and writes the plan in
  its place; the first plan moves behind "The plan from your answers alone". Two changes ("Shorter, in Spanish…")
  and the plan is final. At most five calls a plan. Every failure keeps the first plan and says why in a line.
- The written plan: a title, two lines on what they bring, Your skills, the job it builds on, **Start with what you
  have** (tiles from our lists, by id: the same stack Your apps builds, plus What's new items for pros), four weeks
  (new and novice) or a workflow (pro), a prompt to copy, checks, the words used, apps we haven't checked (by name
  only), spend on top (from our lists) and help near them. Copy my plan copies it as text with the sources.
- `/api/assist` (`netlify/functions/assist.mts`): POST `{answers, goal, job, turns, changes}`, checked by
  `checkAssistRequest()` (unknown fields, a job that isn't theirs, too many follow-ups for the level or too many
  changes: 400). The server rebuilds the facts (`grounding()`) and the prompt; the visitor's words are fenced and the
  system text is the same for everyone at a level. Structured output with a fixed schema (no length keywords);
  `readAssist()` drops unknown ids and words, any sentence with a link, address, markup or price (a prompt's
  `[PRICE]` stays), caps every list, and refuses a plan with no title or under two steps. The page sets every word
  the assistant wrote with `textContent`, with its `lang`.
- The reply is JSON at the end of a stream that sends a space every 2 s while Claude works, so a slow write doesn't
  time out; a call stops after 25 s; a visitor who leaves stops it. Failures before the reply: 429 busy/limit, 502,
  503 off; after it started: `{error: "cut"}`.
- Guards as the other calls: 10/min per IP, same-site Origin, JSON only, an 8 KB body, `max_tokens` 2500
  (`assistMaxTokens`), its own daily count (`dailyAssistCap`, 3,000 calls, about 600 plans; env
  `AI_DAILY_ASSIST_CAP`) and the shared money caps. Nothing the visitor typed is logged; a test checks.
- Tests: `assist.test.mjs` (the core), `assist-api.test.mjs` (the function against the fake, which asks and writes
  like Claude would), `planpage.test.mjs` (the page, and the page script in jsdom).

## Your apps (11 Dec 2026)

The owner: "a service that explains and builds tech stacks for people around their situation, apps used and
budget, for new, novice and pro", then "it should highlight AI support in existing apps too". Designed on the private
preview "HI AI stacks" (claude.ai artifact 8Y5xMSfdtDwsFVQuwLcGfj); the owner then said "use its picks" on all the
open decisions. Built on version E (`claude/home-flow-4c2e71`), on branch `claude/your-apps-3d0714`.

- `/your-apps/` (and `/mallorca/your-apps/`): its own page, made by `appsFrom()` in `scripts/pages.mjs` like a work
  page, not a `pages.json` page, so the bar keeps its nine stops (it's a 3×3 grid on phones). Four questions, in the
  page from the build so nothing moves as it loads: your work and where you do it; the apps you use, each with "I pay
  for it" (apps with no free plan say "Paid plans only"); what you'd spend on top (the plan's budgets, said as
  "Nothing extra / Up to 20 a month / 20 to 100 a month / 100 or more"); and where you've got to with AI, in the
  plan's plain answers only ("Not tried it yet / Dabbled a bit / Use it most weeks"). New, novice and pro are internal
  words: never on the page. The stack fills under them as people answer (`mountYourApps()`); the place starts from
  the edition or the visit's guess and the work from the visit's pick. No `<form>`, so answers can't end up in an
  address; nothing is sent, logged or kept (a test checks the two files for fetch, storage, cookies and console).
- The stack, always in this order: **Already in your apps** (the AI inside the apps they use, then the AI apps they
  use, each "You use it, free" or "You pay for it"), **Couldn't confirm**, **Free to add**, **One paid step** (at most
  one), how they fit together, set up first (three steps), leave out for now, what it costs on top, checkpoints
  (weekly users only), new words and a moment of time back. Then, apart from the stack, the set-up offer.
- The rules (`buildStack()`, tested over every kind of work, place, budget and level):
  - A feature shows when its source puts it in an app they use and doesn't rule out their plan or country. `plan:
    "paid"` features need "I pay for it". `places` are the only countries a source names; elsewhere the feature is
    under Couldn't confirm, or under Leave out for now when the source says it's only there (`onlyThere`, US-only:
    the owner's pick 7). Sources that disagree about a plan (the Figma agent on Starter) go under Couldn't confirm.
  - Rolling out and beta carry that label, and their "Who gets it" names the plans (pick 8). No plans named in the
    source (`plansNamed: false`): the card says to check yours.
  - Someone new sees two features at most and no paid step ("give it four weeks on real work first"); novice four;
    weekly five, newest to them first. Free to add: a free assistant if they use none (Gemini with a Google account,
    Copilot with Microsoft 365, else any of three), then what's free and made for their work (`stack.json` "free").
  - The paid step: never over budget, never for someone new or with "Nothing extra", never a second paid assistant;
    it upgrades an app they use free or something just added free, their kind of work's first. Prices as each maker's
    page showed them (the budget compares the number, whatever the currency).
  - Rules only, no AI-written version (pick 10). Novice copy takes the "new to AI" tone one step further (pick 3).
- `src/data/stack.json`: `features` (each with its app, where it is, who gets it, one Keep in mind, a use per kind of
  work, a first step, a checkpoint, and its maker's pages with the day we checked; or `tool` to take the price page
  from `tools.json`), `extras` (connections such as Xero in Gemini), `free`, `paid`, `out`, the words, the moments and
  the offer. Facts checked 10–11 Dec 2026 on the makers' own pages; the reviewed apps' prices come from `tools.json`
  (checked 8 Dec). Re-check a feature before you change its date, and `checked` with them.
- Money (the owner, 11 Dec 2026): stacks free at every level, **no affiliate links** (the test rejects tracking
  parameters), nothing sponsored. The set-up offer is Not Bad Studio's, a fixed price per level ("Switch on what you
  have", "Set up and connect", "Workflows and agents"), separate from the stack and the same stack whether someone
  books or not. `offer.price` and `offer.length` are null: previews and local builds show "€[set]" and a button that
  says booking isn't open (`__SHOW_UNSET__`); a live build leaves the offer out until they're set. A labelled
  sponsor on the page: not yet.
- Every plan from the answers alone ends with a "Your apps" card (`planCardHtml()`, from `rulesHtml()` in `src/planpage.js`): the AI already in the apps the
  plan's sheet says they pay for (Adobe, Microsoft 365, Google, Canva; "Xero or QuickBooks" and "a paid AI
  assistant" don't say which, so the card asks on the page), and a link to the page. The copied plan adds a
  YOUR APPS line.
- Links to the page: the plan's card and the written plan's "Choose the apps for this plan" (was "Build your stack of
  apps" until the tone session's read, 11 Dec 2026). Where else it goes (the
  dashboard, the Tools page, the bar) is the owner's call. Its first question is buttons too since the plan page
  (the owner: "the drop down is confusing").
- When version E and "In the know" (`claude/happy-bhabha-59c923`) merge, this branch's changes to `main.js`,
  `styles.css`, `vite.config.js`, `scripts/pages.mjs` and this file are small additions at the end or beside the
  work pages; "In the know" adds a `pro` page in the same files, so expect conflicts only where both add a line.

## Local editions (7 Dec 2026)

A local edition is the home page at its own path with local things first: `/mallorca/` is the first. Where AI use is
lower, the page leads with "Start here", "Try it" and local help; it never says or implies that readers are behind.

- Each edition is an entry in `src/data/editions.json`, keyed by its path: its `place` (the "Help near you" place it
  starts on), `near` (places whose stories go first), title and description, lede, example chips (with
  `lang` for any not in English), `lead` (section ids moved up, under the first ad; the section bar follows) and the main-site note (`ask`,
  `hint`). Its `<key>/index.html` is a stub; `vite.config.js` builds the page from `index.html` with
  `applyEdition()` (`scripts/editions.mjs`), so editions never drift from the home page. The build stops if a part
  of `index.html` it changes has gone, and a test checks nothing is lost or doubled.
- Adding one: an entry in `editions.json`, a stub folder (copy `mallorca/index.html`), a link in the footer's
  "Editions" line in `index.html`, and examples the no-AI word list can read (a test checks each one is understood
  and placed in the edition; add town names to `PLACE_WORDS` in `src/plan/situation.js` if not).
- Stories and reading-list items can say where they're from: `"places": ["uk"]` (keys: `pm`, `es`, `eu`, `fr`, `uk`,
  `us`). Tag only what the source says. Stories show it as a label ("UK · Spain"). On an edition, items from `near`
  places go first, closest first (Balearics, then Spain, then the EU for Mallorca), and items from elsewhere go
  last; nothing is hidden. The main site keeps the editor's order, so local stories sit at the end of
  `stories.json`. A test checks each edition has at least one story from its own place.
- On an edition, the place starts on the edition's and the visitor's location never changes it (they can). The
  rest of the page, and the plan page, are the same code.
- Ads can be meant for editions: `"editions": ["mallorca"]`. They show only there, before ads that run everywhere
  (paid still before house). `house-balearics` is the Mallorca one. Dealing also avoids two ads to the same place
  on one page while there's a choice.
- On the main site, a visitor the server places in the Balearics gets one note, once a session: "In Mallorca? There's
  an edition for the island…" with a link and "Stay here". Nobody is redirected. It's fixed in place (no layout
  shift) and never shows over the nudge.
- Draft copy for the owner to check: the Mallorca lede ("Tell us about your work in Spanish, Catalan, English,
  German or any language. We'll show you where AI can help, and where to find help on the island."), the five example chips (Spanish,
  Catalan, English, German, Spanish) and the house ad ("Help on the island").
- Mallorca stories (added 7 Dec 2026, from the sources in `docs/sources.md`): INE's figure for Balearic firms using
  AI, how island tour operators and hotel groups use it (Mallorca Magazin), and free local courses (Santa Eulària,
  Calvià). Each weekly issue should look for one or two more; never invent them.
- Not done yet: photos per edition (the image slots are shared), translated pages (the page is in English; the box
  and written plan already work in any language).

## Communities and social (7 Dec 2026)

The owner: "i want to create a community, how do we connect to existing communities, showcase them ect. i think we
need to have a fb account". The plan, with the checked list and the first message to send, is a private doc:
https://claude.ai/artifact/FNo6YuuAWyH8krxNbAyVvw. In short: link up with groups that already exist before building
our own, show them on the site, spotlight one a week in the email, and open a Facebook Page (a Group later).

- "Find your people: learn with others" (`#communities`, after "Have a listen", a Communities link in the section
  bar): cards built like the podcast cards from `src/data/communities.json`, an icon per kind of group (no logos:
  they aren't ours), what it is, where and what it costs, who runs it, "Why we like it", "Keep in mind", the date
  checked and one "Visit" link. The list follows the place picked in "Help near you" (`COMM_NEAR` in
  `src/main.js`): groups there first, then online ones open to anyone, then the rest. The spotlight and three more
  show (seven until 8 Dec 2026), the rest behind
  "Show all". `spotlight` names this week's group for the main site (`main`) and for each edition (`mallorca`): it
  leads across the column, and it's the one the weekly email features.
- The owner approved the 16 groups and the first spotlights (National Digital Inclusion Network on the main site,
  Cambra de Comerç de Mallorca on the Mallorca edition) on 7 Dec 2026: "Yes, approve them". That doesn't clear the
  `askFirst` groups: they still need their own yes.
- `askFirst: true` marks volunteer-run groups we haven't heard back from. They show in previews and local builds but
  a production build hides them (`__SHOW_ASK_FIRST__` in `vite.config.js`). Take the flag off once they say yes.
- Only real groups, each opened and checked, with the date in `checked`. Never invent one. Public bodies (unions,
  libraries, councils, professional bodies) can be listed straight away; ask volunteer-run meetups first, and ask
  anyone before putting them in the spotlight. Recheck every group every three months and take down any that stop.
- The "Run a group…?" card at the end is in `index.html` (not the JSON) so its `mailto:{{site.contactEmail}}` is
  filled at build time.
- `tests/communities.test.mjs` checks every group's fields, link, kind (`kinds`) and places, the dates, unique ids
  and links, the spotlight, and that the UK, online and each edition have groups of their own.
- The footer's "Follow HI AI" line: `<!--follow-->` in every page's footer, filled by `scripts/follow.mjs` from
  `site.config.json` `social` (facebook, instagram, linkedin). Plain links only: never a like button, embed, pixel or
  SDK. An empty link shows "[page to be added]" in previews and nothing in a production build. Put the Page's link
  there once the owner has made it.
- The Facebook Page kit is in `docs/facebook-page/` (name, category, About text, profile picture, cover, three first
  posts). The owner creates the Page and signs in; we never create accounts or accept terms for them. The Page is
  called "HI AI" (the owner, 7 Dec 2026), with the username @wesayhiai; "We Say Hi AI" only if Facebook refuses
  the name.

## We say HI AI and the supporter kit (10-11 Dec 2026)

The owner, 10 Dec 2026: "refine and tighten the pledge to reflect, and explain our responsible, progressive and
sustainable use of AI… There are levels to this: the now and the next", plus a page of posts, badges and stickers that
businesses, employees and students can use to say they're part of it. Then: "i dont think it should be called a
pledge, more of an inspirational community". The brand tone session wrote three names and three skills wordings; the
owner picked (11 Dec 2026) name A, **We say HI AI**, and **"Your know-how, taken further with AI."** ("for now"). That
evening they went back to **"Your skills, supported by AI."** everywhere ("go back to your skills, with AI support",
then "Yes, all of it").

- `src/data/pledge.json` is the one source (the file and code keep the pledge name, so nothing breaks): the name, the
  heading (the skills line), the spine ("We build our skills in a progressive, responsible and informed way."), a "why",
  `know` (the skills line as I and as we, for the card and banners), **Now** ("How we work", five lines, as we) and
  **Next** ("What we're building", four lines), and three versions (business as we; at work and student as I), each
  with five Now lines (the core said in its voice, one or two lines its own) and four Next lines (the core's first
  three word for word, then its own). `src/pledge.js` writes the HTML; the build fills `<!--pledge-->` in
  `index.html` (the section, so the home page, editions and /our-promise/), and `<!--pledge-versions-->`,
  `<!--pledge-spine-->` and `<!--pledge-why-->` in `join/index.html`. Change the words in the JSON only.
  `tests/pledge.test.mjs` checks the shape, the voice (no "pledge", "a tool" for AI, servant or coach words, hype or
  "human intelligence"; curly apostrophes; short lines) and that nothing visible on the section or /join/ says pledge.
- The section bar, the dashboard link and the page say "We say HI AI"; the address stays /our-promise/ and the anchor
  `#pledge`, so old links work. The button is "Say it with us".
- **/join/** ("Join HI AI", in every footer and behind "Say it with us"): "Say HI AI. Show how you work.", saying it
  is joining. A standalone page with its own `src/join.js` and `src/join.css` (classes start `k`; `.joinkit` because
  `.kit` is the home quick start). Sections: three ways to say it (radio pills; CSS `:has()` shows the one picked, so
  it works without JavaScript), a card the visitor makes ("Sam Lee says HI AI.", the skills line, where, the Now
  lines; drawn on a canvas on their device, saved as hi-ai-card.png, nothing sent), badges and stickers, LinkedIn
  posts (words to copy with one human moment each and #WeSayHIAI, a picture, alt text), profile and Page banners
  (the skills line), an email line and website code, fair use. Sharing is a plain link to LinkedIn's share page,
  never a LinkedIn script or embed.
- **The kit files** are in `public/kit/`, made by `node scripts/kit.mjs` (it empties the folder first). It draws every
  badge, sticker, post and banner as SVG with the text turned into outlines (Figtree and Unbounded from
  `node_modules`, unpacked with fontkit and wawoff2), so the files need no fonts, then saves PNGs with sharp, a zip
  of everything, `join-share.png` (the page's share picture, not in the zip) and `manifest.json`. The seal
  (`hi-ai-seal-*`) reads WE SAY HI AI over PROGRESSIVE · RESPONSIBLE · INFORMED. **Run it after any change to
  `pledge.json`**: the manifest carries its hash and `tests/kit.test.mjs` fails until the kit is remade. The test
  also checks every file is offered on /join/, each has light and dark SVG and PNG, the sizes match, and the SVGs
  carry no scripts, links or text elements.
- Sizes (LinkedIn's help pages, checked 10 Dec 2026): posts 1200 × 1200, profile banner 1584 × 396, Page cover
  1512 × 256 (the older 1128 × 191 is the same shape). Rendering the kit needs no browser.
- Fair use on /join/: use the badges only if you say HI AI and work that way; it's how you work, not our approval or
  a certificate; keep the marks as they are; beside your brand, never in it; we may ask for a badge to come down.
- The social kits say it too: `docs/facebook-page/` (post 3, `post-3-we-say-hi-ai.png`) and `docs/linkedin-page/`
  (merged in from its own session on 11 Dec 2026; post 2, `post-2-we-say-hi-ai.png`, plus a short Words list). Their
  covers, post 1s, tagline and Intro use the skills line. Redraw them with headless Chrome (each README says how).
  The LinkedIn Page's link goes in `site.config.json` `social.linkedin` once the owner has made the Page.
- Everything here says the skills wording since 11 Dec 2026, evening, as the site does (see "Where it changes" under
  "Brand voice").

## Content changes

- When a role, link or wording changes on purpose, add it to `CHANGES` in `tests/parity.test.mjs` so the parity
  test keeps checking everything else.
- Links fixed on 6 Dec 2026: the US state labour link (usa.gov page gone, now the Department of Labor's state
  offices list) and Fundae (España Digital refuses every visitor, now experienciafundae.es).
- Not reachable from anywhere on 6 Dec 2026: aiweekly.co (slopaganda story) and hepi.ac.uk (students story).
  Recheck before launch.
- The TUC link shows a Cloudflare check to scripts; check it by hand.

## Keep me in the know, for pros (10 Dec 2026)

The owner: "add an 'im a pro' Keep me in the know. section or flash. this starts to become a more geeky tech section
for people wanting to push their skills, smart connections, specific tools, agents in [their] industry apps. Did you
know sharing the latest release for figma, xero or whatever the industry apps or tools are".

- One short "Did you know" per AI release inside the apps each kind of work already uses, in `src/data/pro.json`, in
  three sorts (`kinds`, all violet, since all three are AI's): a new feature in the app (`release`), a smart connection
  between apps, such as a connector, plugin or MCP server (`connection`), and an agent in the app (`agent`). Each item: the
  app and its maker, the kinds of work it's for (`roles`, keys of `work.json`), the "Did you know" line (`title`, it
  names the app), what's new, the date the maker gives (or the month alone), the maker's own page (`url` on `site`),
  good for, keep in mind, what stays yours, the technical words it needs (`terms`), and the day it was checked.
- Three places, all from `src/pro.js`: its own page, `/pro/` ("I’m a pro" over "Keep me in the know": the three sorts
  explained, chips for each kind of work starting on the visit's own, eight cards then "Show all"; filled by
  `src/main.js`); a tile at the foot of the home dashboard (`.dpro`, six to swipe on phones, three in a row from 700px,
  the picked kind of work's first, each going to its card at `/pro/#pro-<id>`); and a section at the end of each kind of
  work's page (`#w-pro`, after the prompts, with "In the know" in the landing's links), made at build time by
  `workFrom()`.
- `/pro/` is off the section bar (`"bar": false` in `pages.json`): the bar is a fixed three by three grid on phones. Ask
  the owner before adding a tenth stop.
- Every item comes from the maker's own release note, changelog, blog or newsroom, opened and read on the day in
  `checked`. No press wires or news sites, no affiliate or tracking codes, nothing invented; never work round a bot
  check. Nobody pays to be listed, and the section says so. Newest first, nothing older than six months: drop old ones
  at each refresh and recheck the rest before changing `checked`.
- It can be more technical than the rest of the site, but each technical word gets a line on the card (`terms`:
  MCP, connector, plugin, agent, CRM, API, beta). `tests/pro.test.mjs` fails if an item uses one of those words
  without its line.
- Words: the pro tone from the voice session (direct, specific, what's new, tested on real work), still simple and
  warm. No hype, no "supercharge", never "put AI to work"; AI isn't called a tool. What stays yours is always the
  person's own skill.
- `tests/pro.test.mjs` checks the fields, the maker's own site, plain links, dates (real, not after `checked`, within
  six months, newest first), at least two items for every kind of work and four of each sort, the technical words, the
  tone, and that the page, the tile and every work page have them.
- First set, checked 10 Dec 2026: 36 items from September to 9 December 2026, every kind of work with two to four.
  Swapped on purpose: Toast (its help page gives only a "last updated" date) for Square's Squaremates; Housecall Pro
  (US "coming soon") for ServiceM8's MCP link. Some items are US only so far (Squaremates, QuickBooks in Claude): the
  card says so. Cursor was left out (it's being renamed). Live since 11 Dec 2026 (main 4651029, merged with Your
  apps); the owner confirmed on 12 Dec ("Yes, put it live"). Checked live: /pro/ 36 cards, the dashboard tile and
  #w-pro on the work pages. First preview: https://claude.ai/artifact/WhVohZcYGAT3C9oCXJCUKC.

## Hosting and publishing (live since 7 Dec 2026)

- **Live at https://www.wesayhi.ai.** The bare wesayhi.ai and http:// forward to it. Let's Encrypt certificate for both
  names, renewed by Netlify (first one expires 7 Mar 2027).
- **GitHub:** `wesayhiai/hi-ai`, public (the org is separate from Not Bad Studio's; notbadvinny-gif owns it). Nothing
  secret goes in the repo: the key lives only in Netlify.
- **Netlify:** project `wesayhiai` (id 4a00741e-5878-4be1-92a9-5c910a09756f, https://wesayhiai.netlify.app) in the
  NOT BAD STUDIO team, linked to the repo through Netlify's GitHub app on the wesayhiai org (hi-ai only).
  **Every push to `main` publishes the site within about a minute.** For anything big, push a branch and open a PR:
  Netlify builds a deploy preview, which needs a Netlify team login (`sso_login_context: non_production`).
  The team's credit pool (1,000 a month) is shared with the studio's sites, so batch changes into fewer pushes.
  Undo: Netlify → Deploys → an earlier deploy → "Publish deploy". A push isn't live until the deploy says "ready".
- **Key:** `ANTHROPIC_API_KEY` is set (secret, functions scope, production/previews), entered by the owner with
  `scripts/set-key.sh`. A new key needs a redeploy to take effect.
- **DNS** stays at GoDaddy (the owner's account, UI in Spanish): A `@` 75.2.60.5 and CNAME `www`
  wesayhiai.netlify.app. GoDaddy's `_dmarc` TXT and `_domainconnect` CNAME left as they were. No MX yet.
- `site.config.json`: operator Not Bad Studio, contact hello@wesayhi.ai, domain wesayhi.ai.

## Your work, asked once and kept on this device (11 Dec 2026)

The owner: "quick one on the homepage, should be a pop up industry choice or remebered if logged in (in future) or
remebered by google", then "then everything is relevant". Built on branch `claude/work-popup` (private preview
https://claude.ai/artifact/WbHG2QgbxonFa4ZFoiUT51) and live since 11 Dec 2026 (the owner: "Yes, put it live, keep
Skip remembered").

- **The pop-up** (`#workAsk` in index.html's hero, `src/askwork.js`): on the home page and each edition's, a first
  visit with no choice (none kept on the device, none from earlier in the visit, no `#…` in the address) opens a modal
  `<dialog>` 600 ms after load: "Pick your industry" (the owner, 11 Dec 2026; it was "What's your work?"), under it
  "Let’s see how your skills can be supported by AI." (the owner's words), the twelve kinds of work as big buttons (the pills' own words and order, three across, two on phones;
  no dropdown) and Skip, with "Kept on this device. Never sent to us." In the step card's blue (the owner: "make it
  the blue"): white type, white buttons, the one picked in lime. It sits in the top layer, so nothing on the page moves (`node scripts/layout-shift.mjs` 0.0000–0.0003 on `/`
  and `/mallorca/`, first visit and `--kept`, with the fonts held back and with reduced motion). A sheet from the
  bottom on phones, all twelve and Skip on a 320 × 568 screen without scrolling.
- **A pick** opens that work's own page, `/for/<slug>/` (in an edition, its own; the owner, 11 Dec 2026: "the pop up
  choice should go directly to the sector page"). Back on the home page it's as a pill: the headline stops on that
  work, and READ, TRY, the TOOLS strip, In the know, This week, the reading list and the plan page all put that work
  first. Change opens the pop-up again, and a pick there opens the page too. Skip, Escape or a click outside it stay
  on the home page, for every kind of work. Whatever they choose, Skip included, is kept, so it never asks again on that
  device (the owner, 11 Dec 2026: "keep Skip remembered").
- **Kept on the device:** one value in localStorage, "hiaiWork": a key of `work.json` or "none". No time, count or id;
  never sent, logged or put in an address; no cookie. `src/askwork.js` is the only file that touches localStorage
  (`tests/askwork.test.mjs` checks every file in `src/`). The visit's choice (`sessionStorage` "hiaiWork", as before)
  comes first, so a work page opened this visit leads for the visit; the device keeps only what they picked
  themselves (the pop-up and the pills), never a page they looked at.
- **A return visit:** no pop-up. The page loads tailored (the headline, pills and lists, all in boxes of fixed size)
  but the quick start stays shut, so nothing moves as it loads; the line under the pills says "Hospitality first, as
  you picked." with "Quick start" (opens it) and "Change" (opens the pop-up with their work pressed and "Every kind of
  work" in place of Skip; Escape keeps what they had). After a work page this visit: "Finance first for this visit."
  After a pick: "Hospitality first. Here's your quick start." All fit the line's two-line box down to 320px.
- **Never stacking:** the Mallorca edition's note and the plan nudge are fixed at the foot of the page. While the
  pop-up is waiting or open (`askWaiting` in `src/main.js`), the note is held (`edWaiting`) and the nudge doesn't show;
  once it closes the note shows, and the nudge's 15 seconds start again.
- **Privacy page:** "Cookies and storage" says the one choice stays on the device, that it's never sent, how to change
  it (the buttons under the headline) and how to forget it (clear this site's data), and that some browsers clear it
  themselves after a while. "What we count" now says nothing is stored on the device *for it*.
- **Browsers forget:** Safari deletes a site's script-written storage (localStorage included) after seven days of
  Safari use without a visit (WebKit's tracking prevention, since 2020; a home-screen web app has its own count), so
  some iPhone visitors get asked again. Private windows keep nothing past the window. A browser that keeps nothing
  asks each visit, and one without `<dialog>` (Safari before 15.4) never asks: the pills are there either way.

### Signing in, later (not built)

There's no account. If one comes:
- `keptWork()` in `src/askwork.js` stays the one place a choice is read. An account adds a source: the visit's
  choice, then the signed-in account's, then the device's. `keepWork()` writes to the account too while signed in.
- The value stays a key of `work.json` (or "none"), so moving it is a copy, not a mapping.
- On first sign-in, ask before copying: "Keep Hospitality on your account?" Nothing goes to a server before someone
  signs in and says yes. Signing out leaves the device's copy alone; deleting the account deletes the server's.
- Accounts bring what the site doesn't have today: a store of personal data, a sign-in cookie or token, a privacy page
  rewrite (lawful basis, retention, deletion, a processor list) and, for Spain and the EU, GDPR duties as the
  controller. The "no accounts, no cookies" lede would change.

### "Remembered by Google": the options (for the owner to choose; none built)

- **Chrome sync does nothing here.** Chrome syncs bookmarks, passwords, history, open tabs, payment and address
  details, extensions and settings across a person's devices; data that websites keep in the browser isn't on
  Google's list (help pages 165139 and 13616205, read 11 Dec 2026). So today the choice is per browser, per device,
  and it costs nothing.
- **Sign in with Google** (Google Identity Services): their work follows them to every device where they sign in.
  Cost: everything under "Signing in, later", plus Google's script and frames on the page (the CSP opens to
  accounts.google.com), Google knowing they signed in to HI AI, and with One Tap Google's script loading on every
  page. Google says sign-in data isn't used for ads.
- **Found by Google** (the privacy-free reading): someone who searches "AI for hospitality" lands on
  `/for/hospitality/`, which is already tailored and makes it their visit's choice. Better page titles, descriptions
  and a sitemap; no tracking, nothing stored.
- **Google's own personalisation** (Search, Discover, ads): a site can't set or read it; feeding it means Google
  Analytics or ad tags, which the hard rules forbid. Ruled out.

## Open questions for the owner

- Brand assets came with the design handover (7 Dec 2026); `public/favicon.svg` is its split circle, drawn without
  text. Whether to call the site hiai / "we say hi, AI" in the copy too (it still says HI AI).
- Light or dark: start everyone in light, or follow the device (both palettes are built).
- Email for wesayhi.ai: hello@wesayhi.ai is on the privacy page, but the domain has no mail yet, so mail to it
  bounces. Add it to a Google Workspace (as photo2motion.studio was) or set up forwarding; MX records go at GoDaddy.
- hixai.live: a second address the owner mentioned for later (not registered when checked on 7 Dec 2026).
- Mailing tool for the newsletter, who approves each weekly issue and on what day, next countries, AI budget cap.
- Ads: who sells them and at what price, and the contact for advertisers (direct-sold only for now; no ad network).
  Real images for the slots.
- Privacy-friendly analytics (none yet; the CSP and the privacy page need updating if one is added).
- The Mallorca edition's copy (lede, examples, house ad), and which edition comes next.
- Communities: whether to open a Facebook Group later and who moderates it; a "Says HI AI" label; OK
  to write to the three `askFirst` groups (needs the contact email first).
- The plan page: going live (the owner's yes); page
  descriptions that still say "Tell us your situation" (the owner: "will check when live"); where else to link
  Your apps (the same).
- "What's your work?": which "remembered by Google" option, if any (see "Your work, asked once…"; suggested: better
  titles and descriptions for the /for/ pages). Live, and Skip stays remembered (the owner, 11 Dec 2026).
- Your apps: the set-up prices and session lengths for each level, and the stack check's price; whether people book
  on HI AI or on Not Bad Studio's site; where else the page is linked from; the labelled sponsor (not yet).

## Not built yet (handoff tasks 3 and 4)

- Newsletter sign-up with double opt-in (the band on the home page is a placeholder that sends nothing).
- Writing the weekly stories automatically: the refresh (see "Keeping it current") finds and tags candidates, and a
  person or a Claude session writes them up and checks them at the source.

## Keeping it current (9 Dec 2026)

The owner: "a way to keep it current going forward, so this is the hub for human and AI working together". Every
Sunday at 08:00 a scheduled Claude task on the owner's Mac ("HI AI: weekly refresh") follows `docs/refresh.md`:

- `node scripts/refresh.mjs` reads the trusted sources' feeds (`src/data/sources.json`), keeps the last 10 days'
  stories about AI, tags them by kind of work (the source's own `roles`, plus `rolesIn()` from
  `src/plan/situation.js`, the same words the situation box reads), drops links the site already has, and writes
  `content/inbox/<date>.json`. It prints what's stale: kinds of work with fewer than three stories from the last 21
  days, old stories, tool checks over 30 days, and the reading list and podcasts. It never edits the site's data.
- The session writes the stories in the house style from the originals, adds CC0 photos, rechecks tools, runs the
  tests, build and link check, and publishes the private artifact "HI AI, this week's update" (never a design
  version's preview). Then it asks the owner one question. **Nothing goes live without the owner's yes for that
  week**, and the scheduled task's prompt says so too.
- Every story has `roles` and `date`. The cards show the date, and the work pages say "Updated …" from the newest.
  `tests/match.test.mjs` checks every `roles` tag is a real kind of work and no date is in the future;
  `tests/refresh.test.mjs` checks the feed reading, the tagging, the stale report and `sources.json`, offline.
