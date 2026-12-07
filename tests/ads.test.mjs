// The ad slots: src/data/ads.json is valid, every slot on the page can be filled, ads are dealt fairly (paid first, no
// repeats), and every ad link is safe and marked rel="sponsored noopener".
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SLOTS, linkKind, problems, deal, adHtml, fits, running } from "../src/ads.js";
import ADS from "../src/data/ads.json" with { type: "json" };
import EDITIONS from "../src/data/editions.json" with { type: "json" };

const IMAGES = new URL("../src/images/", import.meta.url);
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");

/* A small seeded random generator, so failures repeat. */
function rng(seed) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
}
const house = (id, extra = {}) => ({ id, sponsor: "HI AI", link: "#try", headline: "H", text: "T", cta: "Go", images: {}, ...extra });
const paid = (id, sizes, extra = {}) => ({
  id, sponsor: "Acme", link: "https://example.com/offer", alt: "Acme course",
  images: Object.fromEntries(sizes.map(s => [s, `ads/${id}-${s}.png`])), ...extra,
});

test("ads.json: every ad is complete, ids are unique and image files exist", () => {
  /** A broken entry would be skipped on the page, so catch it here instead. */
  const ids = new Set();
  for (const ad of ADS.ads) {
    assert.deepEqual(problems(ad), [], `${ad.id}: ${problems(ad).join(", ")}`);
    assert.ok(!ids.has(ad.id), `duplicate id ${ad.id}`);
    ids.add(ad.id);
    for (const p of Object.values(ad.images)) assert.ok(fs.existsSync(new URL(p, IMAGES)), `${ad.id}: missing src/images/${p}`);
  }
});

test("ads.json: every kind of slot on the page has an ad that fits it today", () => {
  /** House ads fit every size, so the page never shows an empty box. */
  const kinds = [...html.matchAll(/data-slot="(\w+)"/g)].map(m => m[1]);
  assert.ok(kinds.length >= 4, "the page should have ad slots");
  for (const k of new Set(kinds)) {
    assert.ok(Object.hasOwn(SLOTS, k), `unknown slot kind ${k}`);
    assert.ok(ADS.ads.some(a => fits(a, k) && running(a, "2026-12-07")), `nothing fits a ${k} slot`);
  }
});

test("every ad slot on the page is labelled Advertisement and has a fixed box", () => {
  /** The label is required by the brief and by EU rules on telling ads apart from content. */
  const slots = [...html.matchAll(/<div class="ad [^"]*" data-slot="\w+">(.*?)<\/div><\/div>/g)];
  assert.equal(slots.length, [...html.matchAll(/data-slot=/g)].length);
  for (const [, inner] of slots) assert.match(inner, /^<p class="adlab">Advertisement<\/p><div class="adbox">$/);
});

test("linkKind lets ads link to our sections, our pages and https sites only", () => {
  assert.equal(linkKind("#try"), "section");
  assert.equal(linkKind("/how-it-works/"), "page");
  assert.equal(linkKind("https://example.com/a?b=c"), "external");
  for (const bad of ["http://example.com", "javascript:alert(1)", "//evil.example", "/\\evil.example", "mailto:a@b.c",
    "data:text/html,x", "https://user:pw@example.com", "#", "", null]) {
    assert.equal(linkKind(bad), null, String(bad));
  }
});

test("problems() catches missing alt text, sponsor, copy and bad sizes", () => {
  assert.deepEqual(problems(house("ok")), []);
  assert.deepEqual(problems(paid("ok", ["300x250"])), []);
  assert.ok(problems(paid("x", ["300x250"], { alt: "" })).includes("alt"));
  assert.ok(problems(house("x", { sponsor: " " })).includes("sponsor"));
  assert.ok(problems(house("x", { cta: "" })).includes("cta"));
  assert.ok(problems(house("x", { tone: "pink" })).includes("tone"));
  assert.ok(problems(paid("x", ["468x60"])).includes("images.468x60"));
  assert.ok(problems(house("x", { from: "7 Dec" })).includes("from"));
  assert.ok(problems(house("Bad id")).includes("id"));
});

test("deal puts paid ads first, avoids repeats and respects dates and sizes", () => {
  const ads = [house("h1"), house("h2"), paid("p-box", ["300x250"]), paid("p-lb", ["728x90"]), paid("p-old", ["300x250"], { until: "2026-12-01" })];
  const picks = deal(ads, ["box", "box", "box", "leaderboard"], "2026-12-07", rng(1));
  assert.equal(picks[0].id, "p-box", "the paid box ad comes first");
  assert.deepEqual(new Set(picks.slice(0, 3).map(a => a.id)).size, 3, "no repeats while ads last");
  assert.ok(!picks.some(a => a.id === "p-old"), "an ad past its end date is left out");
  assert.ok(!picks.some(a => a.id === "p-lb"), "a leaderboard ad without its phone size is left out");
  // More slots than ads: repeats rather than gaps.
  assert.ok(deal([house("only")], ["box", "tall", "leaderboard"], "2026-12-07").every(a => a?.id === "only"));
  assert.deepEqual(deal([], ["box"], "2026-12-07"), [null]);
  // Not started yet.
  assert.deepEqual(deal([paid("soon", ["300x250"], { from: "2027-01-01" })], ["box"], "2026-12-07"), [null]);
});

test("adHtml marks every link sponsored, opens other sites in a new tab and escapes copy", () => {
  const url = p => `/assets/${p.split("/").pop().replace(".png", ".webp")}`;
  const h = adHtml(house("h", { headline: "<b>Hi</b> & \"you\"", link: "#ask" }), "box", url);
  assert.match(h, /href="#ask" rel="sponsored noopener" data-go="ask"/);
  assert.doesNotMatch(h, /target=/);
  assert.match(h, /&lt;b&gt;Hi&lt;\/b&gt; &amp; &quot;you&quot;/);
  const p = adHtml(paid("acme", ["728x90", "320x100"]), "leaderboard", url);
  assert.match(p, /href="https:\/\/example.com\/offer" rel="sponsored noopener" target="_blank"/);
  assert.match(p, /<source media="\(min-width: 768px\)" srcset="\/assets\/acme-728x90.webp">/);
  assert.match(p, /<img src="\/assets\/acme-320x100.webp" alt="Acme course" width="320" height="100"/);
  const b = adHtml(paid("acme", ["300x250"]), "box", url);
  assert.match(b, /width="300" height="250"/);
  assert.doesNotMatch(b, /<picture>/);
});

test("ads for an edition run only there, and go before ads that run everywhere", () => {
  /** An ad sold to the Mallorca edition must not show on the main site, and should win its own edition's slots. */
  for (const ad of ADS.ads) {
    for (const e of ad.editions || []) assert.ok(Object.hasOwn(EDITIONS.editions, e), `${ad.id}: no edition "${e}"`);
  }
  const ads = [house("h-all"), house("h-pm", { editions: ["mallorca"], link: "#local" }), paid("p-all", ["300x250"]),
    paid("p-pm", ["300x250"], { editions: ["mallorca"], link: "https://example.es/curso" })];
  assert.deepEqual(deal(ads, ["box", "box", "box", "box"], "2026-12-07", rng(3), "mallorca").map(a => a.id), ["p-pm", "p-all", "h-pm", "h-all"]);
  const main = deal(ads, ["box", "box", "box", "box"], "2026-12-07", rng(3)).map(a => a.id);
  assert.ok(!main.includes("p-pm") && !main.includes("h-pm"), "edition ads stay off the main site");
  assert.deepEqual(main.slice(0, 2), ["p-all", "h-all"]);
  // Two ads to the same section only once nothing else is left.
  const same = [house("a", { link: "#local" }), house("b", { link: "#local" }), house("c", { link: "#try" })];
  const two = deal(same, ["box", "box"], "2026-12-07", rng(5)).map(a => a.link);
  assert.deepEqual([...two].sort(), ["#local", "#try"]);
  assert.equal(new Set(deal(same, ["box", "box", "box"], "2026-12-07", rng(5)).map(a => a.id)).size, 3);
  assert.deepEqual(problems(house("x", { editions: [] })), ["editions"]);
  assert.deepEqual(problems(house("x", { editions: "mallorca" })), ["editions"]);
  assert.deepEqual(problems(house("x", { editions: ["Mallorca!"] })), ["editions"]);
});
