// Images: every entry in the JSON data has a file in src/images and real alt text, the image slots in the HTML match
// src/data/section-images.json, and the pages still obey the CSP (no inline styles or scripts).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import STORIES from "../src/data/stories.json" with { type: "json" };
import FEED from "../src/data/feed.json" with { type: "json" };
import ROLES from "../src/data/roles.json" with { type: "json" };
import SECTIONS from "../src/data/section-images.json" with { type: "json" };
import VIDEOS from "../src/data/videos.json" with { type: "json" };
import { cardImages } from "../src/match.js";

const IMAGES = new URL("../src/images/", import.meta.url);
const read = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const PAGES = ["index.html", "how-it-works/index.html", "privacy/index.html", "404.html", "join/index.html"];

/* Check one "images" list: each entry names a file that's there, with alt text and an optional credit. */
function checkImages(where, images) {
  assert.ok(Array.isArray(images), `${where}: "images" should be a list`);
  for (const [i, im] of images.entries()) {
    const at = `${where} images[${i}]`;
    assert.equal(typeof im.src, "string", `${at}: src`);
    assert.match(im.src, /^[a-z0-9-]+\/[\w-]+\.(jpe?g|png|webp|avif)$/, `${at}: src should be folder/file.jpg inside src/images`);
    assert.ok(fs.existsSync(new URL(im.src, IMAGES)), `${at}: missing src/images/${im.src}`);
    assert.ok(typeof im.alt === "string" && im.alt.trim().length >= 5, `${at}: needs alt text`);
    if (im.credit !== undefined) assert.ok(typeof im.credit === "string" && im.credit.trim(), `${at}: credit`);
    if (im.focus !== undefined) assert.ok(["left", "right", "top", "bottom"].includes(im.focus), `${at}: focus is left, right, top or bottom`);
    for (const k of Object.keys(im)) assert.ok(["src", "alt", "credit", "focus"].includes(k), `${at}: unknown field ${k}`);
  }
}

test("stories, reading list, roles, sections and video thumbnails: every image has a file and alt text", () => {
  STORIES.stories.forEach((s, i) => checkImages(`stories[${i}]`, s.images));
  FEED.items.forEach((n, i) => checkImages(`feed[${i}]`, n.images));
  for (const [k, r] of Object.entries(ROLES)) checkImages(`roles.${k}`, r.images);
  for (const [k, s] of Object.entries(SECTIONS)) checkImages(`section-images.${k}`, s.images);
  [VIDEOS.basics, ...VIDEOS.courses].forEach((c, i) => checkImages(`videos[${i}] ${c.title}`, c.images ?? []));
});

test("every story and reading card shows a real photo: its own, or its kind of work's", () => {
  /** The owner, 11 Dec 2026: no card without a photo. A story with none of its own needs a kind of work with one. */
  const cards = [...STORIES.stories.map((s, i) => [`stories[${i}]`, s]), ...FEED.items.map((n, i) => [`feed[${i}]`, n])];
  for (const [where, x] of cards) {
    const im = cardImages(x, ROLES)[0];
    assert.ok(im, `${where} "${x.title}": no photo of its own, and none of its roles has one`);
    assert.ok(fs.existsSync(new URL(im.src, IMAGES)), `${where}: missing src/images/${im.src}`);
    assert.ok(typeof im.alt === "string" && im.alt.trim().length >= 5, `${where}: the photo needs alt text`);
  }
});

test("a card with no photo of its own falls back to its first kind of work that has one", () => {
  /** Its own photo wins; then roles in order, skipping one with no photo ("other"); nothing at all is an empty list. */
  const own = [{ src: "stories/x.jpg", alt: "Own photo" }];
  assert.equal(cardImages({ images: own, roles: ["trades"] }, ROLES), own);
  assert.equal(cardImages({ images: [], roles: ["trades"] }, ROLES), ROLES.trades.images);
  assert.equal(cardImages({ roles: ["other", "finance"] }, ROLES), ROLES.finance.images);
  assert.deepEqual(cardImages({ roles: ["other"] }, ROLES), []);
  assert.deepEqual(cardImages({}, ROLES), []);
});

test("the image slots in the home page match section-images.json", () => {
  /** A slot with no entry could never get an image; an entry with no slot would never show. */
  const slots = [...read("index.html").matchAll(/data-img="([\w-]+)"/g)].map(m => m[1]);
  assert.equal(new Set(slots).size, slots.length, "each slot key once");
  assert.deepEqual([...slots].sort(), Object.keys(SECTIONS).sort());
});

test("every image slot in the HTML has a fixed shape, its sizes and a hidden placeholder", () => {
  for (const m of read("index.html").matchAll(/<div ([^>]*data-img="[\w-]+"[^>]*)>/g)) {
    assert.match(m[1], /class="media r(16x9|4x3|3x2|1x1) noimg tone-(blue|sun|human|ink)/, m[1]);
    assert.match(m[1], /data-sizes="[^"]+"/, m[1]);
    assert.match(m[1], /aria-hidden="true"/, m[1]);
  }
});

test("the pages have no inline styles or scripts (the CSP would block them)", () => {
  for (const p of PAGES) {
    const h = read(p);
    assert.doesNotMatch(h, /\sstyle=/i, `${p}: style attribute`);
    assert.doesNotMatch(h, /<style[\s>]/i, `${p}: <style>`);
    for (const m of h.matchAll(/<script\b([^>]*)>/gi)) assert.match(m[1], /\ssrc=/, `${p}: inline <script>`);
    assert.doesNotMatch(h, /\son[a-z]+=/i, `${p}: inline event handler`);
  }
});

test("the weekly email can't send anything yet: no form around it, and its button isn't a submit", () => {
  /** The mailing service isn't chosen. Until it is, nothing typed there may leave the page. */
  const h = read("index.html");
  const band = h.slice(h.indexOf('id="newsletter"'), h.indexOf("</section>", h.indexOf('id="newsletter"')));
  assert.doesNotMatch(band, /<form/);
  assert.match(band, /<button class="btn sun" id="nlGo" type="button">/);
});
