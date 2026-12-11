// The video courses in "From zero to confident, on video" (src/data/videos.json): each card has what it shows, every
// link is a YouTube playlist (we link out and embed nothing), the assistants run in alphabetical order so no brand is
// favoured, and the words follow the tone rules. Since 12 Dec 2026 each card shows its course's YouTube thumbnail,
// saved on our site by scripts/video-thumbs.mjs (nothing loads from YouTube), or its fallback kind of work's photo.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { planSections } from "../src/planpage.js";
import { videoImages } from "../src/match.js";
import ROLES from "../src/data/roles.json" with { type: "json" };
import { jpegSize, usable, slugFor, videoIdFrom, thumbReport, defaultAlt, allCourses, MAX_AGE_DAYS } from "../scripts/video-thumbs.mjs";
import { thumbLine } from "../scripts/refresh.mjs";

const V = JSON.parse(fs.readFileSync(new URL("../src/data/videos.json", import.meta.url), "utf8"));
const PLAYLIST = /^https:\/\/www\.youtube\.com\/playlist\?list=PL[\w-]+$/;

test("every course has what its card shows and a playlist link", () => {
  assert.ok(V.courses.length >= 4);
  for (const c of [V.basics, ...V.courses]) {
    for (const k of ["by", "title", "length", "what", "keepInMind"]) {
      assert.equal(typeof c[k], "string", `${c.title}: ${k}`);
      assert.ok(c[k].trim().length > 1, `${c.title}: ${k} is empty`);
    }
    assert.match(c.url, PLAYLIST, `${c.title}: link must be a YouTube playlist`);
  }
  assert.ok(V.basics.label.trim().length > 1);
  for (const c of V.courses) assert.ok(c.assistant.trim().length > 1, `${c.title}: assistant`);
});

test("assistants run in alphabetical order, one course each", () => {
  const names = V.courses.map(c => c.assistant);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)));
  assert.equal(new Set(names).size, names.length);
});

test("the checked date is real and not in the future", () => {
  assert.match(V.checked, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(!Number.isNaN(Date.parse(V.checked)));
  assert.ok(Date.parse(V.checked) <= Date.now());
});

test("the words follow the tone rules", () => {
  const all = JSON.stringify([V.basics, ...V.courses].map(({ url, title, ...rest }) => rest));
  assert.doesNotMatch(all, /plain English/i);
  assert.doesNotMatch(all, /human intelligence/i);
  assert.doesNotMatch(all, /zero to hero|game.?chang|supercharg|unlock/i);
});

test("the home page has the video section, a bar link to it and the sentence box up top", () => {
  const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<section class="learn" id="learn"/);
  assert.match(html, /<div class="vgrid" id="videos"><\/div>/);
  assert.match(html, /<a href="#learn" data-go="learn">Videos<\/a>/);
  // The card is the sentence only; the plan page asks work, stage and AI use, with buttons (11 Dec 2026).
  for (const id of ["steps", "ask", "sit", "send"]) assert.match(html, new RegExp(`id="${id}"`), id);
  for (const id of ["s2q", "s3q", "s4q", "pkRole", "ov"]) assert.doesNotMatch(html, new RegExp(`id="${id}"`), id);
  const plan = planSections();
  for (const k of ["early", "person", "owner"]) assert.match(plan, new RegExp(`name="plAud" id="plAud-${k}"`), k);
  for (const k of ["never", "dabbled", "weekly"]) assert.match(plan, new RegExp(`name="plExp" id="plExp-${k}"`), k);
  // YouTube is linked, never embedded, and the footer says where the thumbnails come from.
  assert.doesNotMatch(html, /youtube(-nocookie)?\.com\/embed/);
  assert.match(html, /<p class="vfoot">Links open YouTube\. The thumbnails are YouTube’s, kept on our site, so nothing loads from YouTube until you click\./);
});

const THUMBS = new URL("../src/images/videos/", import.meta.url);

test("every course shows its own YouTube thumbnail, saved on our site, with alt text and a credit", () => {
  /** The owner, 12 Dec 2026: "can the videos have image thumbnails". Each is a file here, never a YouTube address. */
  for (const c of allCourses(V)) {
    assert.equal(c.images?.length, 1, `${c.title}: one thumbnail in images`);
    const im = c.images[0];
    assert.match(im.src, /^videos\/[a-z0-9-]+\.jpg$/, `${c.title}: src is videos/<name>.jpg`);
    assert.ok(fs.existsSync(new URL(im.src.slice("videos/".length), THUMBS)), `${c.title}: missing src/images/${im.src}`);
    assert.ok(im.alt.trim().length >= 20, `${c.title}: alt text should describe the video`);
    assert.notEqual(im.alt, defaultAlt(c, ""), `${c.title}: write the alt text by hand after looking at the picture`);
    assert.doesNotMatch(im.alt, /^Opening frame of /, `${c.title}: write the alt text by hand after looking at the picture`);
    assert.match(im.credit, /^Thumbnail: .+ on YouTube$/, `${c.title}: credit names the channel and YouTube`);
    assert.match(c.thumb?.video ?? "", /^[\w-]{11}$/, `${c.title}: thumb.video is the YouTube video id it came from`);
    assert.match(c.thumb?.fetched ?? "", /^\d{4}-\d{2}-\d{2}$/, `${c.title}: thumb.fetched`);
    assert.ok(Date.parse(c.thumb.fetched) <= Date.now() + 86400000, `${c.title}: thumb.fetched is in the future`);
  }
});

test("each thumbnail is 16:9 and at least 640px wide, so it fills its slot without a crop", () => {
  /** maxresdefault and hq720 are 1280x720 with no black bars; the build makes 160, 320 and 640px WebP from them. */
  for (const c of allCourses(V)) {
    const size = jpegSize(fs.readFileSync(new URL(c.images[0].src.slice("videos/".length), THUMBS)));
    assert.ok(usable(size), `${c.title}: ${JSON.stringify(size)} is not a 16:9 JPEG of 640px or more`);
  }
});

test("no thumbnail file is left over from a course that's gone", () => {
  /** YouTube's terms: delete stored data you no longer use. scripts/video-thumbs.mjs deletes them; this catches a hand edit. */
  const files = fs.readdirSync(THUMBS).filter(f => !f.startsWith("."));
  assert.deepEqual(thumbReport(V, files, "2026-12-12").unused, []);
});

test("a course with no thumbnail shows its fallback kind of work's photo", () => {
  /** So no video card goes without a picture, as with the story cards (cardImages). */
  for (const c of allCourses(V)) {
    assert.ok(ROLES[c.fallback]?.images?.length, `${c.title}: fallback "${c.fallback}" must be a kind of work with a photo`);
    assert.equal(videoImages(c, ROLES), c.images, `${c.title}: its own thumbnail comes first`);
    const { images, ...bare } = c;
    assert.equal(videoImages(bare, ROLES), ROLES[c.fallback].images, `${c.title}: falls back to ${c.fallback}`);
  }
  assert.deepEqual(videoImages({ title: "x" }, ROLES), []);
});

test("the short length on the thumbnail stays short", () => {
  /** It sits in the thumbnail's corner beside the play mark; the card's own line has the full length. */
  for (const c of allCourses(V)) {
    if (c.time === undefined) continue;
    assert.ok(typeof c.time === "string" && c.time.trim() && c.time.length <= 14, `${c.title}: time "${c.time}"`);
  }
});

test("nothing on the site loads a picture from YouTube", () => {
  /** Hotlinking i.ytimg.com would send every visitor's address to Google on page load, and the CSP blocks it anyway. */
  const files = ["index.html", "src/data/videos.json", ...fs.readdirSync(new URL("../src/", import.meta.url), { recursive: true })
    .filter(f => f.endsWith(".js")).map(f => `src/${f}`)];
  for (const f of files) {
    const text = fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
    assert.doesNotMatch(text, /ytimg\.com|ggpht\.com|img\.youtube\.com/, `${f} points at a YouTube image server`);
  }
});

test("the thumbnail script reads JPEG sizes, names files and spots what's due", () => {
  /** Offline checks of scripts/video-thumbs.mjs's pure parts; the download itself runs in the weekly refresh. */
  // A tiny JPEG header: SOI, an APP0 segment, then SOF0 with height 720 and width 1280.
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x02, 0xd0, 0x05, 0x00, 0x03, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(jpegSize(jpg), { width: 1280, height: 720 });
  assert.equal(jpegSize(Buffer.from("GIF89a")), null);
  assert.ok(usable({ width: 1280, height: 720 }));
  assert.ok(!usable({ width: 480, height: 360 }), "4:3 with black bars");
  assert.ok(!usable({ width: 320, height: 180 }), "too small");
  assert.equal(slugFor("AI Fluency: Framework and Foundations"), "ai-fluency-framework-and-foundations");
  assert.equal(videoIdFrom("https://i.ytimg.com/vi/bknUn7yMwNI/hqdefault.jpg"), "bknUn7yMwNI");
  assert.equal(videoIdFrom("https://example.org/x.jpg"), null);
  const v = { basics: { title: "A", images: [{ src: "videos/a.jpg" }], thumb: { fetched: "2026-12-01" } },
    courses: [{ title: "B" }, { title: "C", images: [{ src: "videos/c.jpg" }], thumb: { fetched: "2026-10-01" } }] };
  const r = thumbReport(v, ["a.jpg", "c.jpg", "old.jpg"], "2026-12-12");
  assert.deepEqual(r, { missing: ["B"], due: ["A", "C"], expired: ["C"], unused: ["old.jpg"] });
  assert.equal(MAX_AGE_DAYS, 30);
  assert.match(thumbLine(r), /^Video thumbnails: due, run node scripts\/video-thumbs\.mjs \(missing for B; past 30 days for C; unused files old\.jpg\)$/);
  assert.equal(thumbLine({ missing: [], due: [], expired: [], unused: [] }), "Video thumbnails: fresh");
});
