# HI AI LinkedIn Page kit

Everything needed to set up HI AI's own LinkedIn Page: the name, the words, a logo, a cover and the first three posts.
You create the Page and sign in yourself; nobody else can do that for you. Facts about LinkedIn below were checked on
LinkedIn's own help pages on 10 December 2026, with the links. Two limits (tagline and About) come from LinkedIn's own
Learning course, as no help page gives them; both are marked.

The HI AI Page is its own thing, separate from your personal profile (which sells your freelance work) and from Not
Bad Studio's Page. LinkedIn needs a person behind every Page, so your account will be its admin, but everything on the
Page is posted as HI AI.

## What's here

| File | What it is |
|---|---|
| `logo-400.png` | Logo at LinkedIn's recommended 400 × 400: the split hi/ai circle, with the small "x" the site's circles have had since 8 Dec 2026. |
| `logo-1200.png` | The same logo, big, as a master copy. |
| `cover-1512x256.png` | Cover at LinkedIn's size for a Page cover. |
| `post-1-hello.png`, `post-2-pledge.png`, `post-3-find-your-people.png` | Pictures for the first three posts, 1080 × 1350 (4:5). |
| `source/` | The HTML the pictures are drawn from, in the site's own fonts and colours. |

## Before you start

- **Your account:** LinkedIn asks for a personal profile at least a day old, more than one connection, and possibly a
  verified workplace. It also limits making many Pages quickly
  ([can't create a Page](https://www.linkedin.com/help/linkedin/answer/a726850)).
- **Your device:** use a computer, or the LinkedIn app on an iPhone. LinkedIn: "Creating a LinkedIn Page is not
  supported on Android mobile devices"
  ([create a LinkedIn Page](https://www.linkedin.com/help/linkedin/answer/a543852)).
- **Becoming admin:** you'll tick a box saying you have the right to act for HI AI, and you become the Page's super
  admin (same page).
- **Keeping it apart:** leave HI AI off the jobs on your own profile if you want the two kept apart.

## Step by step

1. **Start the Page.** On a computer, click **For Business** (top right of your LinkedIn home page), scroll down and
   click **Create a Company Page**. Choose **Company**, not Showcase page or Educational institution
   ([create a LinkedIn Page](https://www.linkedin.com/help/linkedin/answer/a543852)).
2. **Name: `HI AI`**, the same as the Facebook Page.
   - LinkedIn asks that a Page's name matches the organisation, with nothing false, misleading or infringing, and no
     form of "LinkedIn" ([Page names](https://www.linkedin.com/help/linkedin/answer/a1400469)). HI AI is the
     organisation's name, so it fits.
   - If you'd rather spell it out, or anything comes back about the name, use `We Say Hi AI`, the Facebook kit's
     fallback.
3. **LinkedIn public URL: `wesayhiai`**, so the address is linkedin.com/company/wesayhiai, matching @wesayhiai on
   Facebook. If it's taken, use `wesayhi-ai`.
   - LinkedIn's rules: lower case, at least one character that isn't a number, no double hyphens, and no hyphen at
     the start or end ([public URL](https://www.linkedin.com/help/linkedin/answer/100826)). Both choices pass.
4. **Website: `https://www.wesayhi.ai/`**
5. **Industry: E-Learning Providers.** Second choice: Professional Training and Coaching. Both sit under Education in
   the industry list LinkedIn's help sends you to
   ([industry options](https://www.linkedin.com/help/linkedin/answer/a720019),
   [the list](https://learn.microsoft.com/en-us/linkedin/shared/references/reference-tables/industry-codes-v2)).
6. **Company size and company type:** pick what's true. The form asks for both, but no help page lists the choices, so
   they weren't checked. A likely fit is the smallest size that covers the people who run HI AI, and "Privately held",
   since Not Bad Studio runs it. Don't choose a nonprofit type unless HI AI becomes a registered charity.
7. **Logo:** `logo-400.png`. LinkedIn wants at least 268 × 268, recommends 400 × 400, and takes PNG or JPEG up to
   3 MB ([Page images](https://www.linkedin.com/help/linkedin/answer/a563309)).
8. **Tagline** (optional on the form; 120 characters at most, per LinkedIn's own course
   [Creating your tagline](https://www.linkedin.com/learning/growing-your-business-with-linkedin-pages-22873022/creating-your-tagline)).
   This one is 116:

   > Your skills, supported by AI. Free plans, AI news in everyday words, and groups to learn with, for any kind of work.

   A shorter option (81 characters):

   > Your skills, supported by AI. Free plans for any kind of work, in everyday words.

9. Tick the verification box, click **Create page**, then **Start building your page!**
10. **Cover:** `cover-1512x256.png`. 1512 × 256 is both LinkedIn's minimum and its recommended size, PNG or JPEG up to
    3 MB, and LinkedIn says the edges may be trimmed on some screens
    ([Page images](https://www.linkedin.com/help/linkedin/answer/a563309)).
    - The words and the mark sit well inside both ends.
    - The left quarter stays empty, because the logo covers it on a computer.
    - After uploading, look at the Page on a phone and on a computer.
11. **About (overview)**, under **Edit page** → **Details**. It takes up to 2,000 characters, and you can add the same
    description in another language, per LinkedIn's course
    ([About, overview and company description](https://www.linkedin.com/learning/growing-your-business-with-linkedin-pages-22873022/about-overview-and-company-description)).
    This one is 938:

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

    Leave out the pledge paragraph until the pledge is live at wesayhi.ai/join/, and add it then. A Spanish
    version for the second language isn't written yet.
12. **Button: Visit website**, linking to `https://www.wesayhi.ai/`.
    - The choices are Visit website, Contact us, Learn more, Sign up, Register, Give, Volunteer, Request demo, Buy now
      and Request services.
    - Without the paid Premium Company Page the button sits under "More"
      ([custom button](https://www.linkedin.com/help/linkedin/answer/a5970273)).
13. **Location:** none. HI AI is online.
14. **Send the Page's link** to whoever updates the site. It goes in `site.config.json` → `social.linkedin`, and the
    footer's "Follow HI AI" line then shows it on every page, as a plain link.

## The first three posts

- **Post as HI AI:** before you press Post, check the name at the top of the box says HI AI, not you.
- **Alt text:** add it with **Alt.text** under the picture on a computer, or **ALT** in the app
  ([alternative text](https://www.linkedin.com/help/linkedin/answer/a519856)).
- **Picture size:** the pictures are 1080 pixels wide, as LinkedIn recommends for posts. They're well under its 5 MB
  limit ([sharing photos](https://www.linkedin.com/help/linkedin/answer/100983)).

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

**3. Find your people** (`post-3-find-your-people.png`). A few days after the pledge.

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

- **First fortnight:** the three posts, three or four days apart, on weekday mornings (the UK and Spain both at work).
  Hello first; the pledge once /join/ is live; Find your people after.
- **Then about two a week:**
  - one from the week's issue: one story, what it means for your work, and its source link;
  - one that takes turns: a group in the spotlight, a prompt to try, a tool review, a podcast or a video course.
- **Once a month:** one line of the pledge and a question about it.
- **Every post:**
  - Reply to comments within a working day.
  - Every fact carries its source.
  - Say when AI helped with a post, as the pledge asks.

## Good to know

- **AI labels:** LinkedIn shows a Content Credentials icon on pictures and videos that carry signed C2PA credentials;
  members can't add a label themselves, and nothing says one is needed
  ([AI-generated content](https://www.linkedin.com/help/linkedin/answer/a6282984)). These pictures are graphics drawn
  in HTML, so there's nothing to label. Never post AI-made photos as if they were real.
- **No LinkedIn code on the site:** no Insight Tag, embedded posts, follow or share buttons. They track visitors and
  break the site's no-cookies promise and security rules. Link to the Page with a plain link only.
- **No paid boosts or LinkedIn ads** for now: they rely on the tracking we've promised not to use.
- **A link post's own picture** would be 1200 × 627
  ([link posts](https://www.linkedin.com/help/linkedin/answer/46687)). These three are picture posts with the link in
  the text, so they don't need one.

## Redrawing the pictures

The pictures are HTML in `source/`, using the site's fonts from `node_modules` (run `npm ci` first). From this folder:

```bash
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; F="--headless=new --hide-scrollbars --allow-file-access-from-files"
"$C" $F --force-device-scale-factor=1 --window-size=1200,1200 --screenshot="$PWD/logo-1200.png" "file://$PWD/source/logo.html"
sips -z 400 400 logo-1200.png --out logo-400.png
"$C" $F --force-device-scale-factor=1 --window-size=1512,256 --screenshot="$PWD/cover-1512x256.png" "file://$PWD/source/cover.html"
for p in post-1-hello post-2-pledge post-3-find-your-people; do "$C" $F --force-device-scale-factor=1 --window-size=1080,1350 --screenshot="$PWD/$p.png" "file://$PWD/source/$p.html"; done
```
