// The dashboard under the headline (version D, 8 Dec 2026): the step card, then READ, LISTEN, WATCH and TRY tiles,
// each linking to its full section further down, and four links into the page. The lists are filled by src/main.js,
// so the checks here are on the page's shape: every tile is there, every link lands on a section, and each list
// keeps a fixed height in the CSS so nothing moves when it fills.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
const dash = html.match(/<div class="dash" id="dash">[\s\S]*?\n {2}<\/div>\n/)?.[0] ?? "";

test("the dashboard has the step card, its links and the five tiles, in order", () => {
  /** The owner asked for the field from version C and READ, LISTEN, WATCH and TRY containers, then latest tools. */
  assert.ok(dash, "no dashboard");
  assert.ok(dash.includes('<div class="steps" id="steps"'), "the step card is in the dashboard");
  assert.ok(dash.indexOf('class="dgo"') > dash.indexOf('id="steps"') && dash.indexOf('class="dgo"') < dash.indexOf('class="dt dread"'),
    "the page links sit under the step card");
  const labels = [...dash.matchAll(/<p class="dk">(\w+)<\/p>/g)].map(m => m[1]);
  assert.deepEqual(labels, ["Read", "Listen", "Watch", "Try", "Tools"]);
  for (const id of ["dNews", "dPods", "dVids", "dPrompts", "dTools"]) assert.ok(dash.includes(`id="${id}"`), `#${id}`);
});

test("the example chips are gone from the step card", () => {
  /** The owner: "remove the job examples". */
  assert.doesNotMatch(html, /class="eg"|data-fill=/);
});

test("every tile and link lands on a section that's on the page", () => {
  /** A tile that links nowhere would be a dead end at the top of the page. */
  const targets = [...dash.matchAll(/<a (?:class="dmore" )?href="#([\w-]+)" data-go="\1">/g)].map(m => m[1]);
  assert.deepEqual(targets, ["people", "communities", "local", "pledge", "weekly", "listen", "learn", "try", "latest-tools"]);
  for (const id of targets) assert.match(html, new RegExp(`<section [^>]*\\bid="${id}"`), `#${id} isn't a section`);
});

test("the full sections follow the tiles' order under the dashboard", () => {
  /** The column reads as the tiles do: This week, the podcasts, the videos, something to try, then the tools. */
  const at = id => html.indexOf(` id="${id}"`);
  const order = ["weekly", "listen", "learn", "try", "latest-tools"].map(at);
  assert.ok(order.every(i => i > 0), "a section is missing");
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.ok(at("people") < order[0], "People like you comes before the column");
});

test("the dashboard's lists keep a fixed height", () => {
  /** Filled after the page loads, so each list reserves its space in the CSS: no jump at the top of the page. */
  for (const rule of [/\.dtrack\{[^}]*\bmin-height:\d+px/, /\.dn h3\{[^}]*-webkit-line-clamp:3/, /\.dn \.dso\{[^}]*-webkit-line-clamp:3/, /\.dlisten \.dl\{[^}]*\bheight:\d+px/,
    /\.dwatch \.dl\{[^}]*\bheight:\d+px/, /\.dps\{display:grid\}/, /\.dtl\{[^}]*grid-template-rows:\d+px/, /\.dp\{grid-area:1\/1/]) {
    assert.match(css, rule);
  }
});
