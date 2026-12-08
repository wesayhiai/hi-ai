// Local editions: src/data/editions.json is complete, each edition's page is the home page with only its own changes
// (nothing lost, nothing doubled, the CSP still holds), its examples read without AI, and nearby stories go first.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { applyEdition } from "../scripts/editions.mjs";
import { PLACE_LABELS, editionFor, editionForPlace, localFirst, placeLabel } from "../src/editions.js";
import { OPTIONS, PLACES } from "../src/plan/engine.js";
import { MAX_SITUATION, guessFromText } from "../src/plan/situation.js";
import EDITIONS from "../src/data/editions.json" with { type: "json" };
import STORIES from "../src/data/stories.json" with { type: "json" };
import FEED from "../src/data/feed.json" with { type: "json" };

const read = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const home = read("index.html");
const EDS = Object.entries(EDITIONS.editions);
/* Section ids in page order, and data-slot / data-img values, for comparing a page with the home page. */
const sectionIds = h => [...h.matchAll(/\n<section [^>]*\bid="([\w-]+)"/g)].map(m => m[1]);
const all = (h, re) => [...h.matchAll(re)].map(m => m[1]).sort();
/* The section bar's links go where they say, in the order those parts come down the page, so the bar reads like a
   contents list. Checked on the home page and on every edition built from it. */
function assertBarInOrder(h, what) {
  const bar = h.match(/<nav class="cats"[\s\S]*?<\/nav>/)[0];
  const ids = [...bar.matchAll(/data-go="([\w-]+)"/g)].map(m => m[1]);
  assert.ok(ids.length >= 5, `${what}: section bar`);
  const at = ids.map(id => h.indexOf(` id="${id}"`));
  ids.forEach((id, i) => assert.ok(at[i] > 0, `${what}: the bar links to #${id}, which isn't on the page`));
  assert.deepEqual(at, [...at].sort((x, y) => x - y), `${what}: the bar isn't in page order: ${ids.join(", ")}`);
}

test("the home page's section bar is in page order", () => {
  /** A bar out of step with the page sends people up and down it; the story only works read in order. */
  assertBarInOrder(home, "home page");
});

test("editions.json: every edition is complete and points at things that exist", () => {
  /** A missing field would show as a blank on the page, and a wrong place or section would break the build. */
  assert.ok(EDS.length > 0);
  for (const [key, ed] of EDS) {
    assert.match(key, /^[a-z][a-z0-9-]*$/, `${key}: path`);
    for (const f of ["name", "title", "description", "lede", "ask", "hint"]) {
      assert.ok(typeof ed[f] === "string" && ed[f].trim(), `${key}.${f}`);
    }
    assert.ok(Object.hasOwn(PLACES, ed.place) && ed.place !== "other", `${key}.place`);
    assert.ok(Array.isArray(ed.near) && ed.near.includes(ed.place), `${key}.near should include its own place`);
    for (const p of ed.near) assert.ok(Object.hasOwn(PLACE_LABELS, p), `${key}.near: ${p}`);
    assert.ok(ed.examples.length >= 3 && ed.examples.length <= 6, `${key}: three to six examples`);
    for (const x of ed.examples) {
      assert.ok(x.label.trim() && x.text.trim() && x.text.length <= MAX_SITUATION, `${key}: example ${x.label}`);
      if (x.lang !== undefined) assert.ok(Object.hasOwn(OPTIONS.language, x.lang), `${key}: example lang ${x.lang}`);
    }
    const ids = sectionIds(home);
    for (const id of ed.lead) assert.ok(ids.includes(id), `${key}.lead: no section #${id} in index.html`);
    assert.ok(fs.existsSync(new URL(`../${key}/index.html`, import.meta.url)), `${key}/index.html stub is missing`);
    assert.match(home, new RegExp(`<p class="eds">[\\s\\S]*?href="/${key}/"`), `${key}: no link in the footer's editions list`);
  }
});

test("each edition's page is the home page, rearranged: nothing lost or doubled", () => {
  /** The edition is built from index.html, so a section, image slot or ad slot that went missing would be a bug here. */
  for (const [key, ed] of EDS) {
    const h = applyEdition(home, key, ed);
    assert.match(h, new RegExp(`<html lang="en" data-edition="${key}">`));
    assert.ok(h.includes(`<title>${ed.title}</title>`), `${key}: title`);
    assert.ok(h.includes(`<a class="mark" href="/${key}/"`), `${key}: the mark goes to the edition`);
    assert.deepEqual([...sectionIds(h)].sort(), [...sectionIds(home)].sort(), `${key}: same sections`);
    assert.deepEqual(all(h, /data-slot="(\w+)"/g), all(home, /data-slot="(\w+)"/g), `${key}: same ad slots`);
    assert.deepEqual(all(h, /data-img="([\w-]+)"/g), all(home, /data-img="([\w-]+)"/g), `${key}: same image slots`);
    // The lead sections sit right under the first ad, in the order given, and the section bar follows the page.
    const afterAd = h.slice(h.indexOf('data-slot="leaderboard"'));
    assert.deepEqual(sectionIds(afterAd).slice(0, ed.lead.length), ed.lead, `${key}: lead sections under the ad`);
    assertBarInOrder(h, key);
    // Its own examples, with their languages, and the footer marks this edition as the current page.
    // A page without example chips (version D's dashboard) gets none on the edition either.
    const eg = h.match(/<div class="eg"[\s\S]*?<\/div>/)?.[0];
    if (home.includes('<div class="eg"')) {
      assert.equal([...eg.matchAll(/data-fill="/g)].length, ed.examples.length, `${key}: examples`);
      for (const x of ed.examples.filter(e => e.lang)) assert.ok(eg.includes(`lang="${x.lang}">${x.label}<`), `${key}: ${x.label} lang`);
    } else assert.equal(eg, undefined, `${key}: examples on a page without them`);
    assert.match(h, new RegExp(`<p class="eds">.*href="/${key}/" aria-current="page"`), `${key}: footer`);
    assert.equal([...h.matchAll(/aria-current="page"/g)].length, 1, `${key}: one current page`);
    // The CSP still holds.
    assert.doesNotMatch(h, /\sstyle=|<style[\s>]|\son[a-z]+=/i, `${key}: inline style or handler`);
    for (const m of h.matchAll(/<script\b([^>]*)>/gi)) assert.match(m[1], /\ssrc=/, `${key}: inline <script>`);
  }
});

test("an edition's build stops when index.html has lost a part it changes", () => {
  /** Better a failed build than an edition quietly missing its own title, sections or footer link. (Its lede is used
      only where the page has a line under the headline: version D has the kinds of work there, 8 Dec 2026.) */
  const [key, ed] = EDS[0];
  assert.throws(() => applyEdition(home.replace(/<title>[^<]*<\/title>/, ""), key, ed), /title/);
  assert.throws(() => applyEdition(home, key, { ...ed, lead: ["nope"] }), /#nope/);
  assert.throws(() => applyEdition(home, "../x", ed), /path/);
  assert.throws(() => applyEdition(home.replace(`href="/${key}/"`, 'href="/elsewhere/"'), key, ed), /footer/);
});

test("each edition's examples read without AI, and place the visitor in the edition", () => {
  /** When the AI is off, the word list fills the question sheet. A local example it can't read would fall flat. */
  for (const [key, ed] of EDS) {
    for (const x of ed.examples) {
      const g = guessFromText(x.text);
      assert.ok(g.understood, `${key}: "${x.text}" isn't understood`);
      assert.equal(g.place, ed.place, `${key}: "${x.text}" place`);
    }
  }
});

test("stories and the reading list only use places we have names for", () => {
  /** A place with no label would show a blank badge, and a misspelt one would never sort near. */
  for (const [where, list] of [["stories", STORIES.stories], ["feed", FEED.items]]) {
    list.forEach((x, i) => {
      if (x.places === undefined) return;
      assert.ok(Array.isArray(x.places) && x.places.length, `${where}[${i}].places`);
      for (const p of x.places) assert.ok(Object.hasOwn(PLACE_LABELS, p), `${where}[${i}]: unknown place ${p}`);
    });
  }
  assert.equal(placeLabel(["uk", "es"]), "UK · Spain");
  assert.equal(placeLabel(undefined), "");
});

test("local first: the closest items lead, faraway ones go last, nothing is dropped", () => {
  /** On an edition, readers see their island first, then their country and Europe, but every story is still there. */
  const list = [{ id: 1, places: ["uk"] }, { id: 2 }, { id: 3, places: ["eu"] }, { id: 4, places: ["us"] }, { id: 5 },
    { id: 6, places: ["uk", "es"] }, { id: 7, places: ["pm"] }];
  assert.deepEqual(localFirst(list, ["pm", "es", "eu"]).map(x => x.id), [7, 6, 3, 2, 5, 1, 4]);
  assert.deepEqual(localFirst(list, []).map(x => x.id), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(localFirst(list, undefined).map(x => x.id), [1, 2, 3, 4, 5, 6, 7]);
  assert.notEqual(localFirst(list, []), list, "a copy, so the data isn't reordered in place");
  assert.equal(localFirst(STORIES.stories, ["pm", "es", "eu"]).length, STORIES.stories.length);
});

test("each edition has stories from its own place, and they lead its page", () => {
  /** An edition that leads with somewhere else's news isn't local. Tag real local stories; never invent them. */
  for (const [key, ed] of EDS) {
    const first = localFirst(STORIES.stories, ed.near)[0];
    assert.ok(first.places?.includes(ed.place), `${key}: no story tagged "${ed.place}" in stories.json`);
  }
});

test("editions are found by key and by the visitor's place", () => {
  /** The main site offers the Mallorca edition only to visitors the server places in the Balearics. */
  for (const [key, ed] of EDS) {
    assert.equal(editionFor(key).key, key);
    assert.equal(editionForPlace(ed.place).key, key);
  }
  assert.equal(editionFor(""), null);
  assert.equal(editionFor("toString"), null);
  assert.equal(editionForPlace("other"), null);
});
