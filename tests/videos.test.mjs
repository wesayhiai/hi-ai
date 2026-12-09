// The video courses in "From zero to confident, on video" (src/data/videos.json): each card has what it shows, every
// link is a YouTube playlist (we link out and embed nothing), the assistants run in alphabetical order so no brand is
// favoured, and the words follow the tone rules.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const V = JSON.parse(fs.readFileSync(new URL("../src/data/videos.json", import.meta.url), "utf8"));
const PLAYLIST = /^https:\/\/www\.youtube\.com\/playlist\?list=PL[\w-]+$/;

test("every course has what its card shows and a playlist link", () => {
  assert.ok(V.courses.length >= 4);
  for (const c of [V.basics, ...V.courses]) {
    for (const k of ["by", "title", "length", "what", "keepInMind"]) {
      assert.equal(typeof c[k], "string", `${c.title}: ${k}`);
      assert.ok(c[k].trim().length > 1, `${c.title}: ${k} is empty`);
    }
    assert.match(c.url, PLAYLIST, `${c.title}: link must be a YouTube playlist`);
  }
  assert.ok(V.basics.label.trim().length > 1);
  for (const c of V.courses) assert.ok(c.assistant.trim().length > 1, `${c.title}: assistant`);
});

test("assistants run in alphabetical order, one course each", () => {
  const names = V.courses.map(c => c.assistant);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)));
  assert.equal(new Set(names).size, names.length);
});

test("the checked date is real and not in the future", () => {
  assert.match(V.checked, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(!Number.isNaN(Date.parse(V.checked)));
  assert.ok(Date.parse(V.checked) <= Date.now());
});

test("the words follow the tone rules", () => {
  const all = JSON.stringify([V.basics, ...V.courses].map(({ url, title, ...rest }) => rest));
  assert.doesNotMatch(all, /plain English/i);
  assert.doesNotMatch(all, /human intelligence/i);
  assert.doesNotMatch(all, /zero to hero|game.?chang|supercharg|unlock/i);
});

test("the home page has the video section, a bar link to it and the three questions up top", () => {
  const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<section class="learn" id="learn"/);
  assert.match(html, /<div class="vgrid" id="videos"><\/div>/);
  assert.match(html, /<a href="#learn" data-go="learn">Videos<\/a>/);
  // Either the three dropdowns (versions A and B) or the three steps (version C) ask work, stage and AI use.
  const ids = html.includes('id="steps"') ? ["steps", "stepN", "s2q", "s3q", "s4q"] : ["pkRole", "pkAud", "pkExp", "pkOut"];
  for (const id of ids) assert.match(html, new RegExp(`id="${id}"`), id);
  if (html.includes('id="steps"')) {
    for (const k of ["early", "person", "owner"]) assert.match(html, new RegExp(`data-aud="${k}"`), k);
    for (const k of ["never", "dabbled", "weekly"]) assert.match(html, new RegExp(`data-exp="${k}"`), k);
  }
  // YouTube is linked, never embedded.
  assert.doesNotMatch(html, /youtube(-nocookie)?\.com\/embed/);
});
