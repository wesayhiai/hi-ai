// We say HI AI (src/data/pledge.json; the owner's picks, 11 Dec 2026: name A, and "Your skills, supported by AI.", which
// they went back to that evening after a few hours of "Your know-how, taken further with AI."): what we believe, two levels (Now and Next) and three versions on one shared core. These check the versions
// keep the core, the wording keeps the voice, and the pages get the words from the one file.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PLEDGE, VERSION_KEYS, DEFAULT_VERSION, pledgeHtml, versionsHtml, lineText } from "../src/pledge.js";
import { pageFrom } from "../scripts/pages.mjs";

const read = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const versionLines = () => Object.values(PLEDGE.versions).flatMap(v => [...v.now, ...v.next]);
const allText = () => [PLEDGE.name, PLEDGE.heading, PLEDGE.spine, PLEDGE.why, PLEDGE.know.i, PLEDGE.know.we,
  PLEDGE.now.title, PLEDGE.next.title, ...PLEDGE.now.lines, ...PLEDGE.next.lines,
  ...Object.values(PLEDGE.versions).flatMap(v => [v.tab, v.title, v.who, v.nowTitle, ...v.now, ...v.next])];
/* The core's "we" said by one person. */
const asI = l => l.replace(/\bWe\b/g, "I").replace(/\bwe\b/g, "I").replace(/\bOur\b/g, "My").replace(/\bour\b/g, "my");
/* What a page says out loud: no comments, scripts or tags. */
const words = html => html.replace(/<!--[\s\S]*?-->/g, " ").replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ");

test("we say HI AI: a name, a heading, a spine, a why, five lines for now and four for next", () => {
  assert.equal(PLEDGE.name, "We say HI AI");
  assert.equal(PLEDGE.heading, "Your skills, supported by AI.");
  assert.ok(PLEDGE.spine && PLEDGE.why);
  assert.match(PLEDGE.know.i, /^My skills/);
  assert.match(PLEDGE.know.we, /^Our skills/);
  assert.equal(PLEDGE.now.lines.length, 5);
  assert.equal(PLEDGE.next.lines.length, 4);
  assert.deepEqual(VERSION_KEYS, ["business", "work", "student"]);
  assert.ok(VERSION_KEYS.includes(DEFAULT_VERSION));
});

test("every version keeps the shared core in its own voice", () => {
  const core = PLEDGE.now.lines, next = PLEDGE.next.lines;
  for (const k of VERSION_KEYS) {
    const v = PLEDGE.versions[k];
    assert.equal(v.now.length, core.length, `${k}: now`);
    assert.equal(v.next.length, next.length, `${k}: next`);
    // Next is what we're building together: the first three lines are the core's word for word, the last is its own.
    assert.deepEqual(v.next.slice(0, -1), next.slice(0, -1), `${k}: next starts with the core`);
    assert.ok(!next.includes(v.next.at(-1)), `${k}: its own last Next line`);
  }
  // A business speaks as we; a person at work or a student as I. The middle Now lines are the core's, said that way.
  const b = PLEDGE.versions.business, w = PLEDGE.versions.work, s = PLEDGE.versions.student;
  for (const l of [...b.now, b.next.at(-1)]) assert.match(l, /^(We|Our|Time)\b/, `business speaks as we: ${l}`);
  for (const l of [...w.now, w.next.at(-1), ...s.now, s.next.at(-1)]) assert.match(l, /^(I|My)\b/, `speaks as I: ${l}`);
  for (const i of [1, 2, 3]) {
    assert.equal(b.now[i], core[i], `business now ${i}`);
    assert.equal(w.now[i], asI(core[i]), `at work now ${i}`);
  }
  for (const i of [1, 3]) assert.equal(s.now[i], asI(core[i]), `student now ${i}`);
  assert.equal(b.now[0], "Our people’s skills lead. We use AI to support them.");
  assert.equal(w.now[0], asI(core[0]));
});

test("the wording keeps the voice: skills first, AI isn't a tool or a servant, no hype, not a pledge", () => {
  for (const t of allText()) {
    assert.doesNotMatch(t, /human intelligence/i, t);
    assert.doesNotMatch(t, /plain english/i, t);
    assert.doesNotMatch(t, /power[ -]?up|supercharge|revolution|game[ -]?chang|unlock|leverage/i, t);
    // Never call AI itself a tool; name the product, or say app or assistant.
    assert.doesNotMatch(t, /\b(an?|one more|new) (AI )?tools?\b|\bAI tools?\b/i, t);
    // Nothing that makes AI a servant, a person on the team or a coach.
    assert.doesNotMatch(t, /put AI to work|harness|make AI work for you|grunt work|legwork|teammate|sidekick|co-?worker|coach|tutor|mentor/i, t);
    assert.doesNotMatch(t, /\b(up|re)skill/i, t);
    // A community you join by saying it, not a promise you sign.
    assert.doesNotMatch(t, /pledge|vow|oath|sign up|signed/i, t);
    assert.doesNotMatch(t, /'/, `${t}: use a curly apostrophe`);
  }
  for (const l of [...PLEDGE.now.lines, ...PLEDGE.next.lines, ...versionLines()]) {
    assert.ok(l.length <= 75, `short enough to say: ${l}`);
    assert.match(l, /\.$/, `ends with a full stop: ${l}`);
  }
});

test("the section on the site comes from pledge.json, once, and says HI AI, not pledge", () => {
  const src = read("index.html");
  assert.equal(src.split("<!--pledge-->").length, 2, "one <!--pledge--> in index.html");
  const sec = src.match(/<section class="pledge" id="pledge"[^>]*>[\s\S]*?<\/section>/);
  assert.ok(sec && sec[0].includes("<!--pledge-->"), "inside #pledge");
  assert.match(sec[0], /<p class="pill">We say HI AI<\/p>/);
  assert.doesNotMatch(words(sec[0]), /pledge/i, "the section's words don't say pledge");
  assert.match(pageFrom(src, "our-promise"), /<!--pledge-->/, "carried to /our-promise/");
  const h = pledgeHtml();
  assert.ok(h.includes(`<h2 id="pledgeH">${esc(PLEDGE.heading)}</h2>`));
  assert.ok(h.includes(`<p class="plspine">${esc(PLEDGE.spine)}</p>`));
  for (const l of [...PLEDGE.now.lines, ...PLEDGE.next.lines]) assert.ok(h.includes(`<li>${esc(l)}</li>`), l);
  assert.equal(lineText("why"), esc(PLEDGE.why));
  assert.throws(() => lineText("nothing"));
});

test("on /join/ the three versions are radio buttons and cards, with at work ticked, and nothing says pledge", () => {
  const page = read("join/index.html");
  for (const m of ["<!--pledge-versions-->", "<!--pledge-spine-->", "<!--pledge-why-->"]) assert.equal(page.split(m).length, 2, `one ${m}`);
  assert.doesNotMatch(words(page), /pledge/i, "the page's words don't say pledge");
  const h = versionsHtml();
  assert.equal([...h.matchAll(/<input type="radio" name="pv"/g)].length, 3);
  assert.equal([...h.matchAll(/ checked/g)].length, 1);
  assert.match(h, /value="work" id="pv-work" checked/);
  for (const k of VERSION_KEYS) {
    assert.match(h, new RegExp(`<article class="kv" data-v="${k}" aria-labelledby="kv-${k}">`));
    for (const l of PLEDGE.versions[k].now) assert.ok(h.includes(`<li>${esc(l)}</li>`), `${k}: ${l}`);
  }
  assert.doesNotMatch(words(h), /pledge/i);
  assert.throws(() => versionsHtml("nobody"));
  // The CSS hides the versions that aren't ticked, one rule per version.
  const css = read("src/join.css");
  for (const k of VERSION_KEYS) assert.ok(css.includes(`.ktake:has(input[value="${k}"]:checked) .kv:not([data-v="${k}"])`), k);
});
