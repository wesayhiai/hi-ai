// "I'm a pro: keep me in the know" (src/data/pro.json, src/pro.js, 10 Dec 2026): every item has what its card shows,
// comes from the maker's own site with a plain link, is dated, recent and in newest-first order, explains any technical
// word it uses, and follows the tone rules; every kind of work has items of its own, on its page and on the pro page;
// and the section says nothing is sponsored.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PRO, proList, proFor, proCard, proSection, proDate } from "../src/pro.js";
import { WORK } from "../src/work.js";
import { workFrom, pageFrom } from "../scripts/pages.mjs";
import PAGES from "../src/data/pages.json" with { type: "json" };

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const TODAY = new Date().toISOString().slice(0, 10);
const DATE = /^\d{4}-\d{2}(-\d{2})?$/;
const KINDS = Object.keys(PRO.kinds);
const text = i => [i.title, i.what, i.goodFor, i.keepInMind, i.staysYours].join(" ");

test("every item has what its card shows", () => {
  /** A card with a gap would read as careless, and pros notice. */
  assert.ok(PRO.items.length >= 24, "at least two for each kind of work");
  for (const i of PRO.items) {
    for (const k of ["id", "app", "by", "title", "what", "url", "site", "date", "goodFor", "keepInMind", "staysYours", "checked"]) {
      assert.ok(typeof i[k] === "string" && i[k].trim().length > 1, `${i.id}: ${k}`);
    }
    assert.match(i.id, /^[a-z0-9][a-z0-9-]*$/, `${i.id}: id`);
    assert.ok(KINDS.includes(i.kind), `${i.id}: kind ${i.kind}`);
    assert.ok(Array.isArray(i.roles) && i.roles.length, `${i.id}: roles`);
    for (const r of i.roles) assert.ok(Object.hasOwn(WORK, r), `${i.id}: ${r} isn't a kind of work`);
    assert.ok(i.title.includes(i.app), `${i.id}: the "Did you know" line names the app`);
    assert.doesNotMatch(i.title, /[.!?]$/, `${i.id}: the title has no full stop`);
    for (const k of ["what", "goodFor", "keepInMind", "staysYours"]) assert.match(i[k], /[.!?]$/, `${i.id}: ${k} ends a sentence`);
    for (const t of i.terms ?? []) assert.ok(Object.hasOwn(PRO.terms, t), `${i.id}: no line for "${t}"`);
  }
  assert.equal(new Set(PRO.items.map(i => i.id)).size, PRO.items.length, "ids are unique");
  assert.equal(new Set(PRO.items.map(i => i.url)).size, PRO.items.length, "no release twice");
});

test("each item comes from the maker's own site, with a plain https link", () => {
  /** The owner's rule: every item from the maker's own release note or announcement. No press wires, no news sites,
      and no affiliate or tracking codes, which keeps "Nothing here is sponsored" true. */
  for (const i of PRO.items) {
    assert.match(i.url, /^https:\/\/[^\s"<>]+$/, `${i.id}: ${i.url}`);
    assert.doesNotMatch(i.url, /[?&](utm_|ref=|tag=|aff|affiliate|partner|irclickid|clickid|subid|via=)/i, `${i.id}: tracking in ${i.url}`);
    const host = new URL(i.url).hostname;
    assert.ok(host === i.site || host.endsWith(`.${i.site}`), `${i.id}: ${host} isn't on ${i.site}`);
    assert.doesNotMatch(host, /newswire|prnewswire|businesswire|globenewswire|medium\.com|techcrunch|theverge|youtube/, `${i.id}: ${host} isn't the maker's own site`);
  }
});

test("dates are real, recent and newest first", () => {
  /** "Latest" means latest: nothing after the day we checked, nothing older than six months, and the list in order. */
  assert.match(PRO.checked, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(PRO.checked <= TODAY);
  const oldest = new Date(Date.parse(PRO.checked) - 183 * 864e5).toISOString().slice(0, 10);
  for (const i of PRO.items) {
    assert.match(i.date, DATE, `${i.id}: ${i.date}`);
    assert.ok(!Number.isNaN(Date.parse(i.date)), `${i.id}: ${i.date}`);
    assert.ok(i.date <= i.checked && i.checked <= PRO.checked, `${i.id}: dated after it was checked`);
    assert.ok(i.date.slice(0, 7) >= oldest.slice(0, 7), `${i.id}: older than six months`);
  }
  const dates = PRO.items.map(i => i.date);
  assert.deepEqual(dates, [...dates].sort().reverse(), "pro.json is newest first");
  assert.deepEqual(proList().map(i => i.id), PRO.items.map(i => i.id));
});

test("every kind of work has items of its own, and a mix of the three sorts", () => {
  /** Each work page under /for/ gets its own, and the three sorts the owner named (releases, smart connections,
      agents) are all there. */
  for (const r of Object.keys(WORK)) assert.ok(proFor(r).length >= 2, `${r}: ${proFor(r).length} items`);
  for (const k of KINDS) assert.ok(PRO.items.filter(i => i.kind === k).length >= 4, `few "${k}" items`);
  const order = proList("finance").map(i => i.roles.includes("finance"));
  assert.ok(order.indexOf(false) === -1 || order.slice(order.indexOf(false)).every(x => !x), "the picked work's come first");
});

test("every technical word is explained in a line", () => {
  /** It can be more technical than the rest of the site, but a word like MCP gets a line on what it means. */
  for (const [k, t] of Object.entries(PRO.terms)) {
    assert.ok(t.word && t.means && t.match, `terms.${k}`);
    const re = new RegExp(t.match, "i");
    for (const i of PRO.items) if (re.test(text(i))) assert.ok(i.terms?.includes(k), `${i.id}: says "${text(i).match(re)[0]}" without the line for ${k}`);
  }
  const card = proCard(PRO.items.find(i => i.terms?.length));
  assert.match(card, /<p class="proterm"><b>[^<]+:<\/b> /);
});

test("the words follow the tone rules", () => {
  /** Simple words, no hype, skills first. AI isn't called a tool, and never gets servant words. */
  const all = JSON.stringify(PRO);
  assert.doesNotMatch(all, /plain English|human intelligence|game.?chang|supercharg|unlock|revolution|best.in.class|seamless|effortless|power.?up|put AI to work|harness|grunt work|\bAI tools?\b/i);
  for (const i of PRO.items) assert.doesNotMatch(i.staysYours, /^AI\b/, `${i.id}: what stays yours is yours, not AI's`);
});

test("the card: sort, date, the line, good for, keep in mind, stays yours and the maker's note", () => {
  const i = PRO.items[0], c = proCard(i);
  assert.ok(c.includes(`id="pro-${i.id}"`));
  assert.ok(!proCard(i, { withId: false }).includes(" id="));
  for (const bit of ["Good for", "Keep in mind", "Stays yours", PRO.kinds[i.kind].label, proDate(i.date)]) assert.ok(c.includes(bit), bit);
  assert.match(c, new RegExp(`<a class="src" href="${i.url.replace(/[.?+]/g, "\\$&")}" target="_blank" rel="noopener noreferrer">`));
  assert.equal(proDate("2026-11-23"), "23 Nov 2026");
  assert.equal(proDate("2026-11"), "Nov 2026");
});

test("the pro page, the dashboard tile and every kind of work's page", () => {
  /** Its own page (off the section bar, reached from the tile and the work pages), a tile on the dashboard that
      follows the picked work, and a section at the foot of each work page with its own items. */
  assert.match(html, /<section class="pro" id="pro" aria-labelledby="proH">/);
  assert.match(html, /<section class="pro"[\s\S]*?<p class="indep"><b>Nothing here is sponsored\.<\/b>[\s\S]*?<\/section>/);
  for (const [k, v] of Object.entries(PRO.kinds)) assert.ok(html.includes(`<span class="prok k-${k}">`) && html.includes(`</svg>${v.label}</span>`), `the key names ${v.label}`);
  assert.equal(PAGES.pages.pro.bar, false);
  assert.match(pageFrom(html, "pro"), /<h1 id="proH">Keep me in the know<\/h1>/);
  assert.match(html, /<div class="dt dpro" role="group" aria-labelledby="dProH">[\s\S]*?id="dPro"[\s\S]*?<a class="dmore" href="#pro" data-go="pro">/);
  const main = fs.readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.ok(main.includes("renderDTry(work);\n  renderDPro(work);"), "the tile follows the picked work");
  for (const r of Object.keys(WORK)) {
    const page = workFrom(html, r), own = proFor(r);
    assert.ok(page.includes('<section class="wsec wpro" id="w-pro">'), `${r}: section`);
    assert.ok(page.includes('<a href="#w-pro" data-go="w-pro">In the know</a>'), `${r}: landing link`);
    for (const i of own) assert.ok(page.includes(i.url.replace(/&/g, "&amp;")), `${r}: ${i.id}`);
    assert.ok(page.indexOf('id="w-pro"') > page.indexOf('id="w-prompts"'), `${r}: last, after the prompts`);
  }
  assert.ok(proSection("finance", { to: id => `/x/#${id}` }).includes('href="/x/#pro"'));
});
