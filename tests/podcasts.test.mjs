// The podcasts in "Have a listen" (src/data/podcasts.json): every episode has what a card needs, the same
// "So what for you" and "Keep in mind" as a story, a safe link and a real date, and they run newest first.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const PODS = JSON.parse(fs.readFileSync(new URL("../src/data/podcasts.json", import.meta.url), "utf8"));
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

test("every episode has what its card shows", () => {
  assert.ok(PODS.items.length >= 3);
  for (const p of PODS.items) {
    for (const k of ["show", "by", "title", "summary", "soWhat", "keepInMind", "where", "label"]) {
      assert.equal(typeof p[k], "string", `${p.title}: ${k}`);
      assert.ok(p[k].trim().length > 1, `${p.title}: ${k} is empty`);
    }
    assert.ok(Number.isInteger(p.minutes) && p.minutes > 0, `${p.title}: minutes`);
    assert.match(p.url, /^https:\/\/[^\s"<>]+$/, `${p.title}: link must be https`);
  }
});

test("labels match the dates, and the list runs newest first", () => {
  const dates = PODS.items.map(p => p.date);
  for (const p of PODS.items) {
    const [y, m, d] = p.date.split("-").map(Number);
    assert.ok(!Number.isNaN(Date.parse(p.date)), `${p.title}: date`);
    assert.equal(p.label, `${d} ${MONTHS[m - 1]} ${y}`, `${p.title}: label`);
  }
  assert.deepEqual(dates, [...dates].sort().reverse());
  assert.match(PODS.lastUpdated, /^\d{4}-\d{2}-\d{2}$/);
});

test("the words follow the tone rules", () => {
  const all = JSON.stringify(PODS.items.map(({ url, title, show, ...rest }) => rest));
  assert.doesNotMatch(all, /plain English/i);
  assert.doesNotMatch(all, /human intelligence/i);
});

test("the home page has the Listen section and a link to it", () => {
  const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<section class="listen" id="listen">/);
  assert.match(html, /<div class="pods" id="pods"><\/div>/);
  assert.match(html, /href="#listen"/);
});
