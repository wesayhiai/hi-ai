# HI AI LinkedIn Page kit

Everything needed to set up HI AI's own LinkedIn Page: the name, the words, a logo, a cover and the first three posts.
You create the Page and sign in yourself; nobody else can do that for you. Facts about LinkedIn below were checked on
LinkedIn's own help pages on 10 December 2026, with the links.

The HI AI Page is its own thing: separate from your personal profile (which sells your freelance work) and from Not
Bad Studio's Page. LinkedIn needs a person behind every Page, so your account will be its admin, but everything on the
Page is posted as HI AI.

## What's here

| File | What it is |
|---|---|
| `logo-300.png` | Logo, 300 × 300: the split hi/ai circle, with the small "x" the site's circles have had since 8 Dec 2026. |
| `logo-1200.png` | The same logo, bigger. ⟦check⟧ |
| `cover-1128x191.png` | Cover at LinkedIn's size. |
| `cover-2256x382.png` | The same cover at twice the size, sharper on big screens. ⟦check⟧ |
| `post-1-hello.png`, `post-2-pledge.png`, `post-3-find-your-people.png` | Pictures for the first three posts, 1080 × 1350 (4:5). ⟦check⟧ |
| `source/` | The HTML the pictures are drawn from, in the site's own fonts and colours. |

## Before you start

- Use a computer, or the LinkedIn app on an iPhone. LinkedIn: "Creating a LinkedIn Page is not supported on Android
  mobile devices." On a computer you get every option ([Create a LinkedIn Page](https://www.linkedin.com/help/linkedin/answer/a543852)).
- Sign in to your own LinkedIn account. You'll tick a box saying you have the right to act for HI AI, and you become
  the Page's super admin (same page).
- Leave HI AI off the jobs on your own profile if you want the two kept apart.

## Step by step

1. **Start the Page.** On a computer: the **For Business** menu (top right) → **Create a Company Page**, then choose
   **Company** (not Showcase page or Educational institution) ([Create a LinkedIn Page](https://www.linkedin.com/help/linkedin/answer/a543852)).
2. **Name: `HI AI`**, the same as the Facebook Page. ⟦name rules⟧
3. **LinkedIn public URL: `wesayhiai`**, so the address is linkedin.com/company/wesayhiai, matching @wesayhiai on
   Facebook. If it's taken, try `wesayhi-ai`.
4. **Website: `https://www.wesayhi.ai/`**
5. **Industry: E-Learning Providers.** Second choice: Professional Training and Coaching. Both sit under Education in
   LinkedIn's industry list, which is the list LinkedIn's help sends you to
   ([industry options](https://www.linkedin.com/help/linkedin/answer/a720019),
   [the list](https://learn.microsoft.com/en-us/linkedin/shared/references/reference-tables/industry-codes-v2),
   checked 10 Dec 2026).
6. **Organization size and type:** pick what's true. LinkedIn's help doesn't list the choices, so they weren't
   checked; you'll see them in the form. A likely fit: the smallest size band that covers the people who run HI AI,
   and "Privately held", since Not Bad Studio runs it. Don't choose "Nonprofit" unless HI AI becomes a registered
   charity.
7. **Logo:** `logo-300.png`. ⟦logo⟧
8. **Tagline** ⟦tagline limit⟧:

   > Your skills, supported by AI. Free plans, AI news in everyday words, and groups to learn with, for any kind of work.

   Shorter, if you'd rather (81 characters):

   > Your skills, supported by AI. Free plans for any kind of work, in everyday words.

9. Tick the verification box and press **Create page**.
10. **Cover:** on the Page, **Edit page** → header, upload `cover-2256x382.png` (or the 1128 × 191 one). ⟦cover⟧ Then
    look at the Page on a phone and on a computer.
11. **About (Overview)** ⟦about limit⟧, under **Edit page** → **Details**:

    > HI AI is a free guide, and a movement, for anyone working alongside AI: use AI, and keep getting better at what
    > you do.
    >
    > Tell us about your work in a sentence or two, in any language, and get a plan: what your skills bring, where AI
    > can take some of the load, and how to start with tools you already have. No sign-up, and we don't keep what you
    > type.
    >
    > Every week we share the AI news that matters for work, in everyday words, each story with its source and a "keep
    > in mind". You'll also find free courses, podcasts, tool reviews and groups near you to learn with.
    >
    > The HI AI pledge is for anyone using AI at work: my skills lead and AI supports them; I check what AI makes and
    > own the result; I say when AI helped; I keep learning the craft. There are versions for businesses, employees
    > and students.
    >
    > Nothing on HI AI is sponsored. No tool maker pays to be listed or reviewed, and there are no affiliate links.
    >
    > Human made, AI supported.

    (938 characters.) The pledge paragraph waits for the pledge to go live at /join/; until then leave it out.
12. **Button** ⟦button⟧
13. **Location:** none. HI AI is online.
14. **Send the Page's link** to whoever updates the site. It goes in `site.config.json` → `social.linkedin`, and the
    footer's "Follow HI AI" line then shows it on every page, as a plain link.

## The first three posts

Post each one as HI AI: before you press Post, check the name at the top of the box says HI AI, not you. Add the alt
text with **Alt.text** under the picture on a computer, or **ALT** in the app
([alternative text](https://www.linkedin.com/help/linkedin/answer/a519856)).

**1. Hello** (`post-1-hello.png`). Post it once the Page is set up.

> Hello. We say hi ai.
>
> HI AI is a free guide for anyone working alongside AI. Tell us about your work in a sentence or two, in any
> language, and get a plan: what your skills bring, where AI can take some of the load, and how to start with tools
> you already have.
>
> Every week there's more: the AI news that matters for work, in everyday words, plus free courses, podcasts and
> groups to learn with.
>
> No sign-up, and we don't keep what you type. Try it: https://www.wesayhi.ai/

Alt text: "The HI AI mark: a circle split into a lime 'hi' and a violet 'ai' with a small x between, the words HUMAN
INTELLIGENCE and ARTIFICIAL INTELLIGENCE around it, a 'No slop. Just skills.' sticker, and the line 'Your skills,
supported by AI.'"

**2. The pledge** (`post-2-pledge.png`). Post it only once https://www.wesayhi.ai/join/ is live.

> Use AI, and keep getting better at what you do.
>
> AI takes on more of the work every month. That helps, and it's also how skills slip: what you stop doing, you
> slowly stop knowing.
>
> So we wrote a pledge. What I do today:
> • My skills lead. AI supports them.
> • I check what AI makes, and I own the result.
> • I say when AI helped.
> • I keep learning the craft.
>
> And what we're building together: skills that grow, not fade. Young people learning the craft, with AI as a coach.
> AI used where it helps, not out of habit.
>
> There are versions for businesses, employees and students. Which line matters most where you work? Take the
> pledge: https://www.wesayhi.ai/join/

Alt text: "The HI AI pledge on lime green. Use AI, and keep getting better at what you do. Now, what I do today: my
skills lead, AI supports them; I check what AI makes, and I own the result; I say when AI helped; I keep learning the
craft. Next, what we're building together: skills that grow, not fade; young people learning the craft, with AI as a
coach; AI used where it helps, not out of habit. Take the pledge at wesayhi.ai/join."

**3. Find your people** (`post-3-find-your-people.png`)

> Learning AI goes better with others.
>
> We're gathering the groups that already help people do it: union learning, library sessions, local meetups, free
> courses and online groups. We check each one, and the ones near you come first:
> https://www.wesayhi.ai/communities/
>
> Run a group like this, or know a good one? Tell us in the comments.

Alt text: "A 'Hello, my name is human' name tag above the words Meetups, Union learning, Library sessions, Free
courses and Online groups, and the headline 'Find your people.'"

## Posting rhythm

- **First fortnight:** the three posts, three or four days apart, on weekday mornings (UK and Spain both at work).
  Hello first; the pledge once /join/ is live; Find your people after.
- **Then about two a week:**
  - one from the week's issue: one story, what it means for your work, and its source link;
  - one that takes turns: a group in the spotlight, a prompt to try, a tool review, a podcast or a video course.
- **Once a month:** one line of the pledge and a question about it.
- Reply to comments within a working day. Every fact carries its source. Say when AI helped with a post, as the pledge
  asks. Pictures are graphics, never AI-made photos passed off as real.
- No paid boosts or follower ads for now, and no LinkedIn code on the site (Insight Tag, embeds, share buttons): they
  track visitors and break the site's no-cookies promise. Link to the Page with a plain link only.

## Redrawing the pictures

The pictures are HTML in `source/`, using the site's fonts from `node_modules` (run `npm ci` first). From this folder:

```bash
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; F="--headless=new --hide-scrollbars --allow-file-access-from-files"
"$C" $F --force-device-scale-factor=1 --window-size=1200,1200 --screenshot="$PWD/logo-1200.png" "file://$PWD/source/logo.html"
sips -z 300 300 logo-1200.png --out logo-300.png
"$C" $F --force-device-scale-factor=2 --window-size=1128,191 --screenshot="$PWD/cover-2256x382.png" "file://$PWD/source/cover.html"
"$C" $F --force-device-scale-factor=1 --window-size=1128,191 --screenshot="$PWD/cover-1128x191.png" "file://$PWD/source/cover.html"
for p in post-1-hello post-2-pledge post-3-find-your-people; do "$C" $F --force-device-scale-factor=1 --window-size=1080,1350 --screenshot="$PWD/$p.png" "file://$PWD/source/$p.html"; done
```
