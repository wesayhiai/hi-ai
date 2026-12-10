// The HI AI pledge (src/data/pledge.json, the owner's option A, 10 Dec 2026): two levels, Now and Next, and three
// versions on one shared core. These check the versions keep the core, the wording keeps the tone rules, and the
// pages get the words from the one file.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PLEDGE, VERSION_KEYS, DEFAULT_VERSION, pledgeHtml, versionsHtml } from "../src/pledge.js";
import { pageFrom } from "../scripts/pages.mjs";

const read = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const allText = () => [PLEDGE.heading, PLEDGE.why, PLEDGE.now.title, PLEDGE.next.title, ...PLEDGE.now.lines, ...PLEDGE.next.lines,
  ...Object.values(PLEDGE.versions).flatMap(v => [v.tab, v.title, v.who, v.nowTitle, ...v.now, ...v.next])];

test("the pledge has a heading, a why, four lines for now and three for next", () => {
  assert.ok(PLEDGE.heading && PLEDGE.why);
  assert.equal(PLEDGE.now.lines.length, 4);
  assert.equal(PLEDGE.next.lines.length, 3);
  assert.deepEqual(VERSION_KEYS, ["business", "work", "student"]);
  assert.ok(VERSION_KEYS.includes(DEFAULT_VERSION));
});

test("every version keeps the shared core and adds one line of its own to each level", () => {
  /** At work and student say the core word for word; a business says the same lines as "we". */
  for (const k of VERSION_KEYS) {
    const v = PLEDGE.versions[k];
    assert.equal(v.now.length, PLEDGE.now.lines.length + 1, `${k}: now`);
    assert.equal(v.next.length, PLEDGE.next.lines.length + 1, `${k}: next`);
    assert.deepEqual(v.next.slice(0, PLEDGE.next.lines.length), PLEDGE.next.lines, `${k}: next starts with the core`);
    if (k !== "business") assert.deepEqual(v.now.slice(0, PLEDGE.now.lines.length), PLEDGE.now.lines, `${k}: now starts with the core`);
  }
  const b = PLEDGE.versions.business.now;
  assert.match(b[0], /^Our people’s skills lead\. AI supports them\.$/);
  for (const l of b) assert.match(l, /^(We|Our|Time)\b/, `business speaks as we: ${l}`);
});

test("the wording keeps the tone rules: short lines, your skills, no hype", () => {
  for (const t of allText()) {
    assert.doesNotMatch(t, /human intelligence/i, t);
    assert.doesNotMatch(t, /plain english/i, t);
    assert.doesNotMatch(t, /power[ -]?up|supercharge|revolution|game[ -]?chang|unlock/i, t);
    assert.doesNotMatch(t, /'/, `${t}: use a curly apostrophe`);
  }
  for (const l of [...PLEDGE.now.lines, ...PLEDGE.next.lines, ...Object.values(PLEDGE.versions).flatMap(v => [...v.now, ...v.next])]) {
    assert.ok(l.length <= 75, `short enough to say: ${l}`);
    assert.match(l, /\.$/, `ends with a full stop: ${l}`);
  }
});

test("the pledge on the site comes from pledge.json, once", () => {
  const src = read("index.html");
  assert.equal(src.split("<!--pledge-->").length, 2, "one <!--pledge--> in index.html");
  assert.match(src, /<section class="pledge" id="pledge"[^>]*>[\s\S]*?<!--pledge-->[\s\S]*?<\/section>/, "inside #pledge");
  assert.match(pageFrom(src, "our-promise"), /<!--pledge-->/, "carried to /our-promise/");
  assert.equal(read("join/index.html").split("<!--pledge-versions-->").length, 2, "one <!--pledge-versions--> on /join/");
  const h = pledgeHtml();
  assert.ok(h.includes(`<h2 id="pledgeH">${esc(PLEDGE.heading)}</h2>`));
  for (const l of [...PLEDGE.now.lines, ...PLEDGE.next.lines]) assert.ok(h.includes(`<li>${esc(l)}</li>`), l);
});

test("on /join/ the three versions are radio buttons and cards, with at work ticked", () => {
  const h = versionsHtml();
  assert.equal([...h.matchAll(/<input type="radio" name="pv"/g)].length, 3);
  assert.equal([...h.matchAll(/ checked/g)].length, 1);
  assert.match(h, /value="work" id="pv-work" checked/);
  for (const k of VERSION_KEYS) {
    assert.match(h, new RegExp(`<article class="kv" data-v="${k}" aria-labelledby="kv-${k}">`));
    for (const l of PLEDGE.versions[k].now) assert.ok(h.includes(`<li>${esc(l)}</li>`), `${k}: ${l}`);
  }
  assert.throws(() => versionsHtml("nobody"));
  // The CSS hides the versions that aren't ticked, one rule per version.
  const css = read("src/join.css");
  for (const k of VERSION_KEYS) assert.ok(css.includes(`.ktake:has(input[value="${k}"]:checked) .kv:not([data-v="${k}"])`), k);
});
