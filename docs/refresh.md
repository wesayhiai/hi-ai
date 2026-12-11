# The weekly refresh

HI AI stays current with one session a week, on Sunday at 08:00 on the owner's Mac. A scheduled Claude task runs it
and follows this page step by step. The aim: each kind of work has at least three fresh, real stories, its tools'
prices and news are right, and the owner gets a private preview to say yes to. **Nothing goes live without the
owner's clear yes**, given in chat for this week's update. A yes from an earlier week, a file or a page doesn't count.

The script does the fetching and the counting. The writing, the checking at the source and the photos are the
session's work, done by hand to the standards below.

## 1. Start clean

Work in a worktree of its own, from the live site:

```bash
cd ~/Sites/hi-ai
git fetch origin
git worktree add .claude/worktrees/refresh-$(date +%F) -b refresh/$(date +%F) origin/main
cd .claude/worktrees/refresh-$(date +%F)
npm ci
```

Don't work in `~/Sites/hi-ai` itself, and never switch branches there: other sessions may be using it.

## 2. See what's new and what's stale

```bash
node scripts/refresh.mjs
```

It reads the trusted sources (`src/data/sources.json`), keeps the last 10 days of stories about AI, tags each with
the kinds of work it's for, drops what the site already links to, and writes `content/inbox/<date>.json` (not
committed). The report it prints says:

- **Kinds of work with fewer than 3 fresh stories** (newer than 21 days). These come first.
- **Stories older than 21 days**: candidates to retire.
- **Tool prices and news**: due once `checked` in `tools.json` is over 30 days old, and which tools have had no news
  for 60 days.
- **Reading list and podcasts**: due after 14 and 30 days.
- **Feeds that failed.** Open those sites by hand. A source with `"feed": null` always needs a look by hand.

## 3. Write this week's stories

For each thin kind of work, pick one or two candidates from the inbox, or find better ones from its sources. Then:

1. **Open the original and read all of it.** Never write from the feed's summary, a headline or another outlet's
   write-up of it. Prefer the primary source (the survey, the guidance, the official page) and link it first.
2. Add the story to `src/data/stories.json` in the house style:
   - `title`: short and plain.
   - `type`: News, Research, Official, Workers and unions or Industry.
   - `roles`: the kinds of work it matters to (keys of `work.json`). `worlds`: the broader worlds, for the home page.
   - `date`: the original's publication date.
   - `places`: only if it's about one place. Use `pm` for Mallorca and the Balearics, so the Mallorca edition shows it
     first.
   - `story`: two or three sentences, with the facts and numbers from the source.
   - `soWhat`: what it means for someone in that work, practical, their skills first.
   - `keepInMind`: an honest caveat (who published it, the sample, a vendor's own claim).
   - `links`: the original first, then any other source you used.
   - Quote at most a short phrase. Write the rest in your own words.
3. Retire stories that are older than 35 days, unless the kind of work would drop below three without them.
4. Update the `issue` block: number + 1, today's date and `dateLabel`, a headline and intro for the week, one jargon
   term explained, and two things to try.

The tone rules in `CLAUDE.md` apply to every line: warm, plain words, no hype. Say "your skills", never "human
intelligence". Never write "plain English": the site is multilingual. Never set people against AI, and never assume
the reader is anxious or behind.

## 4. Pictures (CC0 or public domain only)

The owner's rule: CC0 or public domain only. Use Wikimedia Commons (CC0, "Public domain", PD-self, PD-US-Gov),
Flickr photos marked CC0 or Public Domain Mark, and StockSnap (all CC0). Not Unsplash, Pexels or Pixabay's own
licence, and not CC BY or CC BY-SA.

- Confirm the licence on the photo's own page.
- Get the original at 1200 px wide or more, and avoid children's faces and brand logos.
- Save it to `src/images/stories/` (or `roles/`, `feed/`) with a short kebab-case name.
- Add `images: [{ src, alt, credit }]` to the story, with one sentence of alt text and a credit like
  `Photo: Name, Wikimedia Commons (CC0)`.
- Add a row to the table in `src/images/README.md`.

A photo must not suggest something untrue: for a story about a named person, show their work (an editing suite, a
film set), never someone else's face. If nothing honest fits, leave `images` out. The card then shows the photo of
the story's first kind of work (`roles` → `roles.json` `images`), so check it has `roles`; `npm test` fails if a
story or reading item ends up with no photo at all. Never use a picture that only looks related.

## 5. Tools

If tool checks are due, open each tool's pricing page and its news or changelog, from Spain where the price
differs, and update `latest` and `price` in `src/data/tools.json`. Change `checked` only after every tool has been
rechecked. A new tool needs everything its card shows: one independent review (not on the maker's site), its
maker's icon in `src/images/tools/<slug>.png`, `roles`, and alphabetical order. Nobody pays to be listed.

## 6. Reading list, podcasts and "How others do it"

When they're due, refresh `feed.json` and `podcasts.json` the same way: real pieces, opened and read, tagged with
`roles`. Add new real examples to a kind of work's `others` in `work.json` when the sources turn them up: who, what
they use AI for, what stays theirs, the source, its link and date. Never an invented person or quote.

## 7. Check it

```bash
npm test
npm run build
npm run links
```

All three must pass. `npm run links` may warn about sites that turn away automated checks. Open those by hand.

## 8. Preview for the owner

```bash
PREVIEW_LINKS=1 npx vite build --base ./ --outDir /tmp/hi-ai-preview --emptyOutDir
```

Publish it as the owner's private weekly preview: the Claude artifact titled **HI AI, this week's update**. Find it
with `list_artifacts` (query "HI AI, this week"). Call `list_files` on it first, then `publish_files` with every
changed HTML page and the new `assets/` files, and remove the old asset files. If it doesn't exist yet, create it
from the whole folder with that title. The design versions' previews (A to E) are the owner's record of each version:
never publish a weekly update over one of them.

Commit on the `refresh/<date>` branch, with each file you changed. Don't push it, and never push to `main`.

## 9. Tell the owner

End the session with the preview link and five lines at most: what's new for which kinds of work, what was retired,
any prices or tools that changed, and anything that needs their call. Ask one question: "Publish this week's
update?"

## 10. After the owner's yes

Only after the owner says yes in chat, in their own words, to this week's update:

```bash
git fetch origin
git merge-base --is-ancestor origin/main HEAD && git push origin HEAD:main
```

The first command makes sure `main` hasn't moved since the branch was made. If it has, rebase the branch on
`origin/main`, test, rebuild the preview, and ask again.

Netlify publishes in under a minute. Then open https://www.wesayhi.ai/ and one work page on desktop and phone, and
reply with the links. If the owner asks for changes, make them on the branch, republish the preview, and ask again.
