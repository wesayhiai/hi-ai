// The skills wording lives in src/voice.js (the owner's pick, 11 Dec 2026: "Your know-how, taken further with AI.",
// for now). The scripts take it from there; the pages below carry it in their markup, so this keeps them in step.
// When the wording changes: change src/voice.js, then whatever this test names.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { VOICE } from "../src/voice.js";

const read = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const text = h => h.replace(/<[^>]+>/g, "");
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

test("the tagline is the noun and the second line put together", () => {
  assert.equal(VOICE.tagline, `Your ${VOICE.noun}, ${VOICE.further}`);
  assert.equal(VOICE.own, `Your ${VOICE.noun}`);
  assert.equal(VOICE.ai.toLowerCase() + ".", VOICE.further.toLowerCase());
});

test("the home page's headline says the tagline, and turns through the kinds of work with the same noun", () => {
  const src = read("index.html");
  assert.ok(src.includes(`<h1><span class="vh">${VOICE.tagline}</span>`), "the headline screen readers get");
  assert.ok(src.includes(`<span class="on">${VOICE.noun},</span>`), "the headline without JavaScript");
  const turns = [...src.matchAll(/<span data-turn="[\w-]+"><i>[^<]+<\/i> ([^<]+)<\/span>/g)].map(m => m[1]);
  assert.equal(turns.length, 12);
  for (const t of turns) assert.equal(t, `${VOICE.noun},`);
  assert.ok(src.includes(`</span></span> <mark>${VOICE.further}</mark></span></h1>`), "the second line");
  assert.match(src, new RegExp(`<title>HI AI: ${esc(VOICE.tagline.replace(/\.$/, "").replace(/^Y/, "y"))}</title>`));
});

test("every unfolding wordmark opens into the same words", () => {
  for (const page of ["index.html", "join/index.html"]) {
    const line = read(page).match(/<span class="hiai unfold">.*?<span class="line">(.*?)<\/span><\/span><\/span><\/a>/)?.[1];
    assert.ok(line, `${page}: has the unfolding wordmark`);
    assert.equal(text(line), VOICE.unfold, page);
  }
});

test("the old wording has gone from what visitors read", () => {
  /** The motto "Human made, AI supported." stays (the owner's words), and "AI support agent" in tools.json is a
      product. Everything else visitors read that said the old line now says the new one. */
  const pages = ["index.html", "how-it-works/index.html", "join/index.html", "src/work.js", "src/planpage.js",
    "src/plan/engine.js", "scripts/pages.mjs", "src/data/editions.json"];
  for (const p of pages) {
    // Comments keep the owner's earlier words as history, so they're left out.
    const s = read(p).replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "")
      .replaceAll("Human made, AI supported.", "").replaceAll("<span>AI supported.</span>", "");
    assert.doesNotMatch(s, /supported by AI|with ai support|AI support\b|support your skills|AI supports|in support|AI can support/i, p);
  }
});
