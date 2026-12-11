// The dashboard under the headline (version D, 8 Dec 2026): the step card, then READ, LISTEN, WATCH, TRY and TOOLS
// tiles, each linking to its full section further down, and four links into the page. Under it, the weekly email. The lists are filled by src/main.js,
// so the checks here are on the page's shape: every tile is there, every link lands on a section, and each list
// keeps a fixed height in the CSS so nothing moves when it fills.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
const dash = html.match(/<div class="dash" id="dash">[\s\S]*?\n {2}<\/div>\n/)?.[0] ?? "";

test("the dashboard has the step card, its links and the six tiles, in order", () => {
  /** The owner asked for the field from version C and READ, LISTEN, WATCH and TRY containers, then latest tools, then
      "I'm a pro: keep me in the know" (10 Dec 2026). */
  assert.ok(dash, "no dashboard");
  assert.ok(dash.includes('<div class="steps" id="steps"'), "the step card is in the dashboard");
  assert.ok(dash.indexOf('class="dgo"') > dash.indexOf('id="steps"') && dash.indexOf('class="dgo"') < dash.indexOf('class="dt dread"'),
    "the page links sit under the step card");
  const labels = [...dash.matchAll(/<p class="dk">([^<]+)<\/p>/g)].map(m => m[1]);
  assert.deepEqual(labels, ["Read", "Listen", "Watch", "Try", "Tools", "I’m a pro"]);
  for (const id of ["dNews", "dPods", "dVids", "dPrompts", "dTools", "dPro"]) assert.ok(dash.includes(`id="${id}"`), `#${id}`);
});

test("the example chips are gone from the step card", () => {
  /** The owner: "remove the job examples". */
  assert.doesNotMatch(html, /class="eg"|data-fill=/);
});

test("every tile and link lands on a section that's on the page", () => {
  /** A tile that links nowhere would be a dead end at the top of the page. */
  const targets = [...dash.matchAll(/<a (?:class="dmore" )?href="#([\w-]+)" data-go="\1">/g)].map(m => m[1]);
  assert.deepEqual(targets, ["newsletter", "communities", "local", "pledge", "weekly", "listen", "learn", "try", "latest-tools", "pro"]);
  for (const id of targets) assert.match(html, new RegExp(`<section [^>]*\\bid="${id}"`), `#${id} isn't a section`);
});

test("the full sections follow the tiles' order under the dashboard", () => {
  /** The column reads as the tiles do: This week, the podcasts, the videos, something to try, then the tools. */
  const at = id => html.indexOf(` id="${id}"`);
  const order = ["weekly", "listen", "learn", "try", "latest-tools", "pro"].map(at);
  assert.ok(order.every(i => i > 0), "a section is missing");
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.ok(at("dash") < at("newsletter") && at("newsletter") < order[0], "the weekly email sits between the dashboard and the column");
});

test("People like you is gone, and the weekly email takes its place", () => {
  /** The owner: "remove the whatever your work plan, have the newsletter container". */
  assert.doesNotMatch(html, /id="people"|Whatever your work|#people/);
  for (const page of ["how-it-works/index.html", "privacy/index.html", "404.html"]) {
    assert.doesNotMatch(fs.readFileSync(new URL(`../${page}`, import.meta.url), "utf8"), /#people/, `${page}: bar`);
  }
});

test("each news card has a photo in a box of fixed size", () => {
  /** The owner: "the news should have the images". The photo's box is fixed, so the carousel doesn't grow as they load.
      A story with no photo of its own shows its kind of work's (cardImages, tests/images.test.mjs). */
  const main = fs.readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(main, /<article class="dn">\$\{mediaHtml\(cardImages\(s, ROLES\)/);
  assert.match(css, /\.dn>\.media\{[^}]*\bheight:\d+px/);
  assert.match(css, /\.dtrack\{[^}]*\bmin-height:371px/, "the floor fits a card at its tallest: photo, three title lines, three so-what lines");
});

test("the page is light only, even where a viewer asks for dark", () => {
  /** The owner: "light mode only", then "its still in dark mode": the claude.ai preview sets data-theme="dark". */
  assert.doesNotMatch(css, /data-theme|prefers-color-scheme:\s*dark|color-scheme:\s*dark/);
});

test("the dashboard's lists keep a fixed height", () => {
  /** Filled after the page loads, so each list reserves its space in the CSS: no jump at the top of the page. */
  for (const rule of [/\.dtrack\{[^}]*\bmin-height:\d+px/, /\.dn h3\{[^}]*-webkit-line-clamp:3/, /\.dn \.dso\{[^}]*-webkit-line-clamp:3/, /\.dlisten \.dl\{[^}]*\bheight:\d+px/,
    /\.dwatch \.dl\{[^}]*\bheight:\d+px/, /\.dps\{display:grid\}/, /\.dtl\{[^}]*grid-template-rows:\d+px/, /\.dp\{grid-area:1\/1/,
    /\.pml\{[^}]*grid-template-rows:\d+px/, /\.pmt\{[^}]*-webkit-line-clamp:4/, /\.dpfor\{[^}]*height:20px/]) {
    assert.match(css, rule);
  }
});

test("the news carousel moves on its own, with no arrows or count", () => {
  /** The owner: "remove this, have the carousel move through the news" (the arrows and the "1 / 15" count). It waits on
      hover and focus, stops once someone moves it themselves, and stays still for anyone who asks for reduced motion. */
  const main = fs.readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.doesNotMatch(html, /id="dPrev"|id="dNext"|id="dCount"|class="dnav"/);
  assert.doesNotMatch(css, /\.dnav\{|\.dbtn\{|\.dcount\{/);
  const auto = main.match(/function autoDNews\(\) \{[\s\S]*?\n\}/)?.[0] ?? "";
  assert.ok(auto, "no autoDNews");
  assert.match(auto, /prefers-reduced-motion: reduce/);
  for (const t of ["pointerenter", "focusin", "pointerdown", "wheel", "touchstart", "keydown", "visibilitychange", "IntersectionObserver"]) {
    assert.ok(auto.includes(t), `autoDNews doesn't handle ${t}`);
  }
  assert.match(main, /if \(DASH\) \{[\s\S]*?autoDNews\(\);/);
});

test("containers have small corners", () => {
  /** The owner: "reduce rounded corner size on all containers". Every card, tile and field takes its corner from these
      three, so they're the whole of it; pills (99px) and circles stay round. */
  const px = name => Number(css.match(new RegExp(`--${name}:(\\d+)px`))?.[1]);
  assert.ok(px("r") <= 10 && px("r-lg") <= 12 && px("r-sm") <= 6, `--r ${px("r")}, --r-lg ${px("r-lg")}, --r-sm ${px("r-sm")}`);
  for (const m of css.matchAll(/border-radius:(\d+)px/g)) assert.ok(+m[1] <= 12 || +m[1] >= 99, `a hard-coded ${m[1]}px corner`);
});
