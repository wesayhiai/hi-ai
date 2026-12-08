// No mono font on the site (the owner, 8 Dec 2026: "change the mono font to this", pointing at a Figtree link, then
// "remove all mono font"). Kickers, datelines, labels and the prompts to copy are Figtree like everything else.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = path => fs.readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("no stylesheet rule or font import asks for a mono font", () => {
  /** A label falling back to the browser's monospace would bring the look back without anyone choosing it. */
  assert.doesNotMatch(read("src/styles.css"), /--mono|monospace|Space Mono|Menlo|Courier/i);
  assert.doesNotMatch(read("src/fonts.js"), /^import .*space-mono/m);
});

test("no page uses an element browsers set in monospace by default", () => {
  /** <code>, <pre>, <kbd>, <samp> and <tt> come out in monospace unless styled, so they're kept off the pages. */
  for (const page of ["index.html", "how-it-works/index.html", "privacy/index.html", "404.html", "src/main.js"]) {
    assert.doesNotMatch(read(page), /<(code|pre|kbd|samp|tt)[\s>]/, page);
  }
});
