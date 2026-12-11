# HI AI Facebook Page kit

Everything needed to set up the HI AI Facebook Page: the name, category and words, a profile picture, a cover and
the first three posts. You create the Page and sign in yourself; nobody else can do that for you. Facts about
Facebook below were checked on Meta's own help pages on 7 December 2026, with the links.

## What's here

| File | What it is |
|---|---|
| `profile-picture-1080.png` | Profile picture: the split hi/ai circle, tilted like the site's mark. PNG, as Meta suggests for a logo. |
| `cover-1640x624.png` | Cover, sharp on big screens. |
| `cover-851x315.jpg` | The same cover at the size Meta says loads fastest (36 KB, under its 100 KB). Use either. |
| `post-1-hello.png`, `post-2-find-your-people.png`, `post-3-we-say-hi-ai.png` | Pictures for the first three posts, 1080 × 1350 (4:5). |
| `source/` | The HTML the pictures are drawn from, in the site's own fonts and colours. |

## Before you start

- You need your own Facebook account, in good standing, with a confirmed email or phone number. Meta: "Anyone with a
  Facebook account can create a Page" ([create a Page](https://www.facebook.com/help/104002523024878?locale=en_GB)).
  New or restricted accounts may not be able to make one
  ([can't create a Page](https://www.facebook.com/help/224490150894941?locale=en_GB)).
- Linking Instagram or WhatsApp is optional: you can skip it.
- Have the site's address and contact email ready. Both are still blank in `site.config.json`; leave those fields
  empty on the Page until they exist.

## Step by step

1. **Name: `HI AI`** (the owner's choice, 7 Dec 2026). If Facebook refuses it, use `We Say Hi AI`.
   - Meta allows capitals only for acronyms, and no slogans, symbols or single general words in a name
     ([Page name rules](https://www.facebook.com/help/519912414718764?locale=en_GB)). HI and AI read as acronyms
     (human intelligence, artificial intelligence). A reviewer could still read "HI" as the word "hi", hence the
     fallback.
   - Keep "Your skills, supported by AI." for the Intro, not the name.
2. **Category: "Community"**, plus the closest education category the picker offers (type "education" and choose).
   - Meta says pick the most specific fit, and you can change it any time
     ([categories](https://www.facebook.com/help/222732947737668?locale=en_GB)).
   - Don't pick "Nonprofit organisation" unless HI AI is a registered charity: charity details there need
     verification and can't be changed yourself
     ([Page info](https://www.facebook.com/help/160672070698623?locale=en_GB)).
3. **Intro** (101 characters at most; this is 85):

   > Your skills, supported by AI. Free plans in everyday words. Human made, AI supported.

   "Your skills, supported by AI." is the site's wording (the owner went back to it on 11 Dec 2026, after trying "Your
   know-how, taken further with AI."). If it changes, change the Intro, the cover and post 1 with it.

4. **Longer description**, if the Page offers one under About or Details:

   > HI AI is a free guide, and a community, for skilled people who use AI well in the work they're good at. Tell us
   > about your work in a sentence or two, in any language, and get a plan: what your skills bring, where AI can take
   > some of the load, and how to start with tools you already have. Every week we share the news in everyday words
   > and a group near you to learn with. No sign-up, and we don't keep what you type.

5. **Profile picture:** `profile-picture-1080.png`. Facebook crops it to a circle and shows it at 176 × 176 on a
   computer and 196 × 196 on a phone; Meta asks for at least 320 × 320
   ([sizes](https://www.facebook.com/help/125379114252045?locale=en_GB)).
6. **Cover:** `cover-1640x624.png` (or the small JPG). After uploading, look at the Page on a phone and on a computer.
   If anything is cut, drag the cover to move it ([change your cover](https://www.facebook.com/help/333543230019115?locale=en_GB)).
   - Keep in mind: Meta's own description of the cover's shape on phones and computers disagrees with what
     third-party guides measure. So the cover keeps its words and mark in the middle band and leaves the bottom left
     (where the profile picture sits) empty. It works either way.
   - Cover videos are gone; photos only.
7. **Username:** ask for `@wesayhiai` (matches the wordmark). Facebook says whether it's free.
8. **Contact and website:** add the site's address and contact email once they exist. No street address: HI AI is
   online.
9. **Send the Page's link** to whoever updates the site. It goes in `site.config.json` → `social.facebook`, and the
   footer's "Follow HI AI" line then shows it on every page.

## The first three posts

Post them a few days apart, then about two posts a week: one sharing the week's issue, one putting a group in the
spotlight (see the community plan). `[link]` is the site's address once it's live.

**1. Hello** (`post-1-hello.png`)

> Hello. We say hi ai.
>
> HI AI is a free guide for anyone working alongside AI. Tell us about your work in a sentence or two, in any
> language, and get a plan: what your skills bring, where AI can take some of the load, and how to start with tools
> you already have.
>
> No sign-up. We don't keep what you type. Try it: [link]

Alt text: "The HI AI mark, a circle split into lime 'hi' and violet 'ai', with HUMAN INTELLIGENCE and ARTIFICIAL
INTELLIGENCE around it, a 'No slop. Just skills.' sticker and the words 'Your skills, supported by AI.'"

**2. Find your people** (`post-2-find-your-people.png`)

> Learning AI goes better with others.
>
> We're gathering the groups that already help people do it: union learning, library sessions, local meetups, free
> courses and online groups. The first ones are on the site now, with the ones near you first: [link]#communities
>
> Run a group like this, or know a good one? Tell us in the comments.

Alt text: "A 'Hello, my name is human' name tag above the words Meetups, Union learning, Library sessions, Free
courses and Online groups, and the headline 'Find your people.'"

**3. We say HI AI** (`post-3-we-say-hi-ai.png`)

> We say HI AI: hi to AI, on our terms. Our skills lead, and we use AI to support them. How we work now: we
> know what an app does, what it costs and where our data goes; we check every result, and own it; we say when we
> used AI; and we keep private things out of AI apps, at work and at home. Next: skills that get sharper every
> year, young people learning the craft with AI's support, and time back for family and the things we love.
>
> There are versions for businesses, people at work and students, with badges and posts to share: [link]/join/
>
> #WeSayHIAI

Alt text: "We say HI AI, on lime green: your skills, supported by AI. Five numbered lines under Now and four
under Next."

## Good to know

- **AI labels:** Meta's label is now called "AI content". You must disclose realistic AI-made pictures, video or
  voice; illustrations, graphics and posts that only talk about AI need no label
  ([Meta Transparency Centre](https://transparency.meta.com/enforcement/taking-action/transparency-for-ai-generated-media),
  updated 2 December 2026). These pictures are graphics drawn by hand in HTML, so no label.
- **Keep the site free of Facebook code:** no like box, embedded posts, pixel or Facebook login on the site. They track
  visitors and break the site's no-cookies promise and security rules. Link to the Page with a plain link only.
- **No paid boosts or Meta ads** for now: they rely on the tracking we've promised not to use.
- **A Group later.** A Page can run a Group and post in it as the Page; members join and post as themselves
  ([Pages in groups](https://www.facebook.com/help/598453443693392?locale=en_GB)). Open one only when two or three
  people can moderate most days. Start it with a few rules (be kind; no selling; share what you made yourself; say
  when AI helped) and one membership question, such as "What kind of work do you do?" (Meta allows up to three,
  [membership questions](https://www.facebook.com/help/200755420421098?locale=en_GB)).

## Redrawing the pictures

The pictures are HTML in `source/`, using the site's fonts from `node_modules` (run `npm ci` first). To redraw one
with Chrome, from this folder:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor=1 --window-size=1640,624 --screenshot="$PWD/cover-1640x624.png" "file://$PWD/source/cover.html"
```

Window sizes: profile 1080,1080; cover 1640,624; posts 1080,1350. For the small cover:

```bash
sips -s format jpeg -s formatOptions 82 -z 315 851 cover-1640x624.png --out cover-851x315.jpg
```
