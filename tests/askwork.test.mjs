// "What's your work?" (src/askwork.js, 11 Dec 2026): the home page asks once in a pop-up, the kinds of work as buttons,
// and the visitor's own device keeps the answer. These pin down the promises on the privacy page (one value, on the
// device, never sent), that it's the pills' own choices, that it's on the home page only, and that it never stacks
// with the Mallorca note or the plan nudge.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { JSDOM } from "jsdom";
import { homeFrom, pageFrom, workFrom, planFrom } from "../scripts/pages.mjs";
import { applyEdition } from "../scripts/editions.mjs";
import EDITIONS from "../src/data/editions.json" with { type: "json" };
import { WORK } from "../src/work.js";
import { KEEP_KEY, SKIPPED, keptWork, keepWork, mountWorkAsk } from "../src/askwork.js";

const read = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const src = read("index.html");

test("only askwork.js keeps anything on the device, and only the one value", () => {
  /** The privacy page says one choice stays on the device and nothing else does. Every other script keeps to
      sessionStorage (this visit) or nothing; none sets a cookie or sends a beacon. */
  const files = fs.readdirSync(new URL("../src/", import.meta.url), { recursive: true }).filter(f => f.endsWith(".js"));
  for (const f of files) {
    const s = read(`src/${f}`);
    if (f !== "askwork.js") assert.doesNotMatch(s, /localStorage/, f);
    assert.doesNotMatch(s, /document\.cookie|sendBeacon|indexedDB/, f);
  }
  const s = read("src/askwork.js");
  assert.deepEqual([...s.matchAll(/localStorage\.(\w+)\(([^,)]*)/g)].map(m => `${m[1]}(${m[2]})`), ["getItem(KEEP_KEY)", "setItem(KEEP_KEY)"]);
  assert.doesNotMatch(s, /fetch\(|XMLHttpRequest|console\./, "it never sends or logs the choice");
});

test("the pop-up's buttons are the pills', in their order, with Skip and no dropdown", () => {
  /** The owner finds dropdowns confusing; the pop-up and the pills are the same choice, so they say the same words. */
  const home = homeFrom(src);
  const pills = [...home.matchAll(/<button type="button" data-work="([\w-]+)" aria-pressed="false">([^<]+)<\/button>/g)].map(m => [m[1], m[2]]);
  const picks = [...home.matchAll(/<button type="button" data-pick="([\w-]+)" aria-pressed="false">([^<]+)<\/button>/g)].map(m => [m[1], m[2]]);
  assert.equal(picks.length, Object.keys(WORK).length);
  assert.deepEqual(picks, pills);
  assert.deepEqual(picks.map(([k]) => k), Object.keys(WORK));
  const dlg = home.match(/<dialog class="askwork" id="workAsk"[\s\S]*?<\/dialog>/)[0];
  assert.match(dlg, /<h2 id="workAskH">Pick your industry<\/h2>/); // the owner, 11 Dec 2026
  assert.match(dlg, /id="workSkip">Skip</);
  assert.match(dlg, /Never sent to us\./);
  assert.doesNotMatch(dlg, /<select|<form| style=| on[a-z]+=/i, "buttons only, and nothing the CSP forbids");
});

test("it's on the home page and each edition's, and nowhere else", () => {
  /** It asks on arrival at the home page. A section page, a work page or the plan page has its own job to do. */
  assert.ok(homeFrom(src).includes('id="workAsk"'));
  for (const [ek, ed] of Object.entries(EDITIONS.editions)) assert.ok(homeFrom(applyEdition(src, ek, ed), ek).includes('id="workAsk"'), ek);
  assert.ok(!pageFrom(src, "this-week").includes('id="workAsk"'), "a section page");
  assert.ok(!workFrom(src, "hospitality").includes('id="workAsk"'), "a work page");
  assert.ok(!planFrom(src).includes('id="workAsk"'), "the plan page");
});

test("the page script asks only when nothing's chosen, and the two notes wait for it", () => {
  /** A return visit, a choice from earlier in the visit, or a link to a place on the page means no pop-up. The
      Mallorca note and the plan nudge are fixed at the foot of the page: they show only once it has closed. */
  const main = read("src/main.js");
  assert.match(main, /if \(\$\("workAsk"\) && !saved && deviceWork\(\) === null && location\.hash\.length <= 1\) \{/);
  assert.match(main, /if \(askWaiting\) \{ edWaiting = where; return; \}/, "the Mallorca note waits");
  assert.match(main, /if \(nudgeSeen\(\) \|\| ON_PLAN \|\| askWaiting \|\| /, "so does the nudge");
  assert.match(main, /function asked\(\) \{\n {2}askWaiting = false;\n {2}if \(edWaiting\) offerEdition\(edWaiting\);/, "and shows after");
  assert.match(main, /onPick: role => \{\n {4}keepWork\(role\);\n {4}if \(role\) \{ leaving = true; location\.assign\(fromHere\(workHref\(role, ED\?\.key\)\)\); return; \}\n {4}pickWork\("", false\);/,
    "a pick is kept and opens that work's page (the owner: \"the pop up choice should go directly to the sector page\"); Skip stays");
  assert.match(main, /onClose: \(\) => \{ if \(!leaving\) asked\(\); \}/, "nothing shows at the foot of a page that's leaving");
});

test("the privacy page says what stays on the device and how to clear it", () => {
  /** One honest line: what's kept, that it's never sent, how to change it and how to forget it. */
  const p = read("privacy/index.html");
  assert.match(p, /One choice stays on your device: the kind of work you pick on the home page, or that you skipped the question\./);
  assert.match(p, /It’s never sent to us\. To change it, use the buttons under the home page’s headline; to forget it, clear this site’s data in your browser\./);
});

/* ---------- the pop-up, in jsdom ---------- */

let dom, picked, closed;
/* A fresh home page with the pop-up wired up. jsdom has <dialog> but not showModal, so a stand-in opens it. */
function load(saved) {
  dom = new JSDOM(homeFrom(src), { url: "https://hi.example/" });
  const w = dom.window;
  w.HTMLDialogElement.prototype.showModal = function showModal() { this.open = true; };
  w.HTMLDialogElement.prototype.close = function close() { this.open = false; };
  globalThis.document = w.document;
  globalThis.localStorage = w.localStorage;
  if (saved !== undefined) w.localStorage.setItem(KEEP_KEY, saved);
  picked = [];
  closed = 0;
  return mountWorkAsk({ onPick: r => picked.push(r), onClose: () => { closed += 1; } });
}
const $ = id => document.getElementById(id);
const click = el => el.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
const escape = () => $("workAsk").dispatchEvent(new dom.window.Event("cancel", { cancelable: true }));

beforeEach(() => { picked = []; });

test("what the device keeps: a kind of work, Skip, or nothing at all", () => {
  /** Anything else in the slot (an old or edited value) reads as never answered, so the pop-up simply asks again. */
  load();
  assert.equal(keptWork(), null);
  keepWork("hospitality");
  assert.equal(localStorage.getItem(KEEP_KEY), "hospitality");
  assert.equal(keptWork(), "hospitality");
  for (const v of ["", "other", "nonsense", SKIPPED]) {
    keepWork(v);
    assert.equal(localStorage.getItem(KEEP_KEY), SKIPPED, `${JSON.stringify(v)} means every kind of work`);
  }
  localStorage.setItem(KEEP_KEY, "<script>");
  assert.equal(keptWork(), null);
  assert.equal(localStorage.length, 1, "one value, nothing else");
});

test("a pick in the pop-up closes it and names the work", () => {
  /** The page does the tailoring (onPick), then whatever waited for the pop-up may show (onClose). */
  const ask = load();
  assert.equal(ask.open(), true);
  assert.equal(ask.isOpen(), true);
  assert.equal($("workSkip").textContent, "Skip");
  assert.equal(document.querySelectorAll('#workAsk [aria-pressed="true"]').length, 0, "nothing pre-picked");
  click(document.querySelector('[data-pick="finance"]'));
  assert.deepEqual(picked, ["finance"]);
  assert.equal(closed, 1);
  assert.equal(ask.isOpen(), false);
});

test("Skip and Escape both mean every kind of work, on first asking", () => {
  /** Either way they've answered, so the page keeps that and doesn't ask again. */
  let ask = load();
  ask.open();
  click($("workSkip"));
  assert.deepEqual(picked, [""]);
  ask = load();
  ask.open();
  escape();
  assert.deepEqual(picked, [""]);
  assert.equal(ask.isOpen(), false);
});

test("changing: their work is pressed, Escape keeps it, and they can go back to every kind", () => {
  /** "Change" under the pills opens it with the current choice; closing it without a pick changes nothing. */
  const ask = load("teacher");
  ask.open("teacher");
  assert.equal(document.querySelector('[data-pick="teacher"]').getAttribute("aria-pressed"), "true");
  assert.equal($("workSkip").textContent, "Every kind of work");
  escape();
  assert.deepEqual(picked, [], "Escape changes nothing");
  assert.equal(closed, 1);
  ask.open("teacher");
  click($("workSkip"));
  assert.deepEqual(picked, [""]);
  ask.open("");
  assert.equal($("workSkip").textContent, "Skip", "and asks as new once they have none");
});

test("a browser without <dialog> just keeps the pills", () => {
  /** open() says it couldn't, so the page shows what waited for it straight away. */
  const ask = load();
  delete dom.window.HTMLDialogElement.prototype.showModal;
  assert.equal(ask.open(), false);
});
