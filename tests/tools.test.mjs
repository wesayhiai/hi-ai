// "Latest AI tools, reviewed" (src/data/tools.json): every tool has what its card shows, every link is a plain https
// link with no affiliate or tracking code, each review comes from an outlet that isn't the tool's maker, the tools run
// in alphabetical order so none is favoured, the dates are real, the words follow the tone rules, and the page says
// that nothing is sponsored, in the section and in every footer.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const T = JSON.parse(fs.readFileSync(new URL("../src/data/tools.json", import.meta.url), "utf8"));
const read = path => fs.readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TODAY = new Date().toISOString().slice(0, 10);
const links = t => [t.latest.url, t.price.url, t.review.url];

test("every tool has what its card shows", () => {
  /** A card with a gap would read as careless, and a review section can't afford that. */
  assert.ok(T.tools.length >= 4);
  for (const t of T.tools) {
    for (const k of ["name", "by", "slug", "staysYours", "ourTake"]) assert.ok(typeof t[k] === "string" && t[k].trim().length > 1, `${t.name}: ${k}`);
    assert.match(t.slug, /^[a-z][a-z0-9-]*$/, `${t.name}: slug`);
    for (const k of ["what", "url"]) assert.ok(t.latest[k]?.trim(), `${t.name}: latest.${k}`);
    assert.doesNotMatch(t.latest.what, /[.!?]$/, `${t.name}: the card adds the full stop after "what"`);
    for (const k of ["free", "paid", "shown", "short", "url"]) assert.ok(t.price[k]?.trim(), `${t.name}: price.${k}`);
    for (const k of ["outlet", "title", "url", "gist"]) assert.ok(t.review[k]?.trim(), `${t.name}: review.${k}`);
    assert.ok(t.review.rating === null || (typeof t.review.rating === "string" && t.review.rating.trim()), `${t.name}: rating`);
    assert.equal(t.goodFor.length, 3, `${t.name}: three things it's good for`);
    assert.equal(t.watchFor.length, 2, `${t.name}: two things to watch`);
    assert.ok(t.price.short.length <= 32, `${t.name}: the short price fits its dashboard card`);
  }
  assert.equal(new Set(T.tools.map(t => t.slug)).size, T.tools.length, "slugs are unique");
});

test("every tool has its maker's icon", () => {
  /** The owner: "the tools should have the icons of the tools". A missing file would leave a gap beside the name. */
  for (const t of T.tools) assert.ok(fs.existsSync(new URL(`../src/images/tools/${t.slug}.png`, import.meta.url)), `${t.name}: src/images/tools/${t.slug}.png`);
});

test("links are plain https, with no affiliate or tracking code", () => {
  /** We say nothing is sponsored and there are no affiliate links; this is what keeps that true. */
  for (const t of T.tools) for (const url of links(t)) {
    assert.match(url, /^https:\/\/[^\s"<>]+$/, `${t.name}: ${url}`);
    assert.doesNotMatch(url, /[?&](utm_|ref=|tag=|aff|affiliate|partner|irclickid|clickid|subid)/i, `${t.name}: tracking in ${url}`);
  }
});

test("each review is independent of the tool's maker", () => {
  /** An "independent review" on the maker's own site, or by the maker, would not be one. */
  for (const t of T.tools) {
    const host = new URL(t.review.url).hostname;
    for (const own of [t.latest.url, t.price.url]) assert.notEqual(host, new URL(own).hostname, `${t.name}: review on the maker's site`);
    assert.ok(!t.review.outlet.toLowerCase().includes(t.by.toLowerCase()), `${t.name}: review by its maker`);
  }
});

test("tools run in alphabetical order, so none is favoured", () => {
  /** The same rule as the video courses: order says nothing about which is best. */
  const names = T.tools.map(t => t.name.toLowerCase());
  assert.deepEqual(names, [...names].sort());
});

test("the dates are real and not in the future", () => {
  /** A review date after the day we checked it would be a typo, and a stale one should show its age honestly. */
  assert.match(T.checked, DAY);
  assert.ok(T.checked <= TODAY);
  for (const t of T.tools) for (const d of [t.latest.date, t.review.date]) {
    // A month alone ("2026-11") is allowed when the source gives no day: inventing one would be worse.
    assert.match(d, /^\d{4}-\d{2}(-\d{2})?$/, `${t.name}: ${d}`);
    assert.ok(!Number.isNaN(Date.parse(d)) && d <= T.checked, `${t.name}: ${d}`);
  }
});

test("the words follow the tone rules", () => {
  /** Warm and plain, never hype, and the site is multilingual, so never "plain English". */
  const text = JSON.stringify(T);
  assert.doesNotMatch(text, /plain English|human intelligence|game.?chang|supercharg|unlock|revolutionar|best.in.class/i);
});

test("the page says nothing is sponsored, in the section and every footer", () => {
  /** The owner: "state somewhere that nothing is sponsored". */
  const home = read("index.html");
  assert.match(home, /<section class="tools" id="latest-tools"/);
  assert.match(home, /<p class="indep"><b>Nothing here is sponsored\.<\/b>/);
  for (const page of ["index.html", "how-it-works/index.html", "privacy/index.html", "404.html"]) {
    assert.match(read(page), /<footer class="foot">[\s\S]*<p class="indep"><b>Independent\.<\/b> Nothing here is sponsored/, `${page}: footer`);
  }
});
