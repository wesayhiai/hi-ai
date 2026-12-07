// The groups in "Find your people" (src/data/communities.json): every one has what its card needs, a "Why we like it"
// and a "Keep in mind", a safe link and the date it was checked; places and kinds are ones the page knows; the
// spotlight is one of them; both the main site and the Mallorca edition have groups of their own. Also the footer's
// "Follow" line (scripts/follow.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PLACE_LABELS, EDITION_LIST } from "../src/editions.js";
import { followHtml, followProblems } from "../scripts/follow.mjs";

const COMMS = JSON.parse(fs.readFileSync(new URL("../src/data/communities.json", import.meta.url), "utf8"));
const SITE = JSON.parse(fs.readFileSync(new URL("../site.config.json", import.meta.url), "utf8"));
const ISO = /^\d{4}-\d{2}-\d{2}$/;

test("every group has what its card shows", () => {
  assert.ok(COMMS.items.length >= 6);
  for (const c of COMMS.items) {
    for (const k of ["id", "name", "kind", "by", "what", "why", "keepInMind", "cost", "where", "checked"]) {
      assert.equal(typeof c[k], "string", `${c.name}: ${k}`);
      assert.ok(c[k].trim().length > 1, `${c.name}: ${k} is empty`);
    }
    assert.match(c.url, /^https:\/\/[^\s"<>]+$/, `${c.name}: link must be https`);
    assert.ok(Object.hasOwn(COMMS.kinds, c.kind), `${c.name}: kind "${c.kind}"`);
    assert.ok(Array.isArray(c.places), `${c.name}: places`);
    for (const p of c.places) assert.ok(Object.hasOwn(PLACE_LABELS, p), `${c.name}: place "${p}"`);
    if (c.lang) assert.match(c.lang, /^[a-z]{2}$/, `${c.name}: lang`);
  }
});

test("ids and links are unique, and each spotlight is one of the groups, near its edition", () => {
  const ids = COMMS.items.map(c => c.id);
  assert.equal(new Set(ids).size, ids.length);
  const urls = COMMS.items.map(c => c.url);
  assert.equal(new Set(urls).size, urls.length);
  assert.deepEqual(Object.keys(COMMS.spotlight).sort(), ["main", ...Object.keys(EDITION_LIST)].sort());
  for (const [where, id] of Object.entries(COMMS.spotlight)) {
    const c = COMMS.items.find(x => x.id === id);
    assert.ok(c, `spotlight for ${where}: "${id}"`);
    assert.ok(!c.askFirst, `spotlight for ${where}: "${id}" hasn't said yes yet`);
    if (where !== "main") assert.ok(c.places.some(p => EDITION_LIST[where].near.includes(p)), `spotlight for ${where} is near it`);
  }
  for (const c of COMMS.items) if ("askFirst" in c) assert.equal(c.askFirst, true, `${c.name}: askFirst is true or left out`);
});

test("every group was checked, and never after the list's own date", () => {
  assert.match(COMMS.lastChecked, ISO);
  for (const c of COMMS.items) {
    assert.match(c.checked, ISO, `${c.name}: checked`);
    assert.ok(!Number.isNaN(Date.parse(c.checked)), `${c.name}: checked`);
    assert.ok(c.checked <= COMMS.lastChecked, `${c.name}: checked after lastChecked`);
  }
});

test("the main site and each edition have groups of their own", () => {
  assert.ok(COMMS.items.some(c => c.places.includes("uk")), "a UK group");
  assert.ok(COMMS.items.some(c => c.places.length === 0), "an online group open to anyone");
  for (const [key, ed] of Object.entries(EDITION_LIST)) {
    assert.ok(COMMS.items.some(c => c.places.includes(ed.place)), `${key}: a group from ${ed.place}`);
  }
});

test("the words follow the tone rules", () => {
  const all = JSON.stringify(COMMS.items.map(({ url, name, ...rest }) => rest));
  assert.doesNotMatch(all, /plain English/i);
  assert.doesNotMatch(all, /human intelligence/i);
  assert.doesNotMatch(all, /power up/i);
});

test("the home page has the section, a link to it and a way to suggest a group", () => {
  const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<section class="comms" id="communities">/);
  assert.match(html, /<div class="commg" id="commg"><\/div>/);
  assert.match(html, /id="commMore"/);
  assert.match(html, /href="#communities" data-go="communities"/);
  assert.match(html, /href="mailto:\{\{site\.contactEmail\}\}/);
});

test("the footer's Follow line: plain links, only once a page exists", () => {
  assert.deepEqual(followProblems(SITE.social), []);
  for (const f of ["index.html", "how-it-works/index.html", "privacy/index.html", "404.html"]) {
    assert.equal(fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8").split("<!--follow-->").length, 2, f);
  }
  assert.equal(followHtml({ facebook: "" }), "");
  assert.match(followHtml({ facebook: "" }, { preview: true }), /Facebook \[page to be added\]/);
  const live = followHtml({ facebook: "https://www.facebook.com/example" });
  assert.match(live, /<a href="https:\/\/www\.facebook\.com\/example" target="_blank" rel="noopener">Facebook<\/a>/);
  assert.doesNotMatch(live, /<script|<iframe/);
  assert.throws(() => followHtml({ facebook: "http://facebook.com/x" }));
  assert.throws(() => followHtml({ facebook: "https://example.com/facebook" }));
  assert.throws(() => followHtml({ tiktok: "https://www.tiktok.com/@x" }));
});
