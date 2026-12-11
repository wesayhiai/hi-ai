// The supporter kit (public/kit/, offered on /join/, drawn by scripts/kit.mjs): every file the page offers is there,
// every file is offered, the pictures were drawn from today's pledge, the SVGs need no fonts and fetch nothing, and
// the LinkedIn pictures are the sizes LinkedIn asks for.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { PLEDGE, VERSION_KEYS } from "../src/pledge.js";

const read = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const MANIFEST = JSON.parse(read("public/kit/manifest.json"));
const page = read("join/index.html");
const FILES = Object.keys(MANIFEST.files);
const linked = [...new Set([...page.matchAll(/(?:href|src)="\/kit\/([^"]+)"/g)].map(m => m[1]))];

test("the kit's pictures were drawn from the pledge as it is now", () => {
  /** Change pledge.json, then run node scripts/kit.mjs, or the posts and banners would say the old words. */
  const hash = createHash("sha256").update(fs.readFileSync(new URL("../src/data/pledge.json", import.meta.url))).digest("hex").slice(0, 16);
  assert.equal(MANIFEST.pledge, hash, "run node scripts/kit.mjs");
});

test("every file in the manifest is in public/kit, at its size", () => {
  const onDisk = fs.readdirSync(new URL("../public/kit/", import.meta.url)).filter(f => f !== "manifest.json").sort();
  assert.deepEqual(onDisk, [...FILES].sort());
  for (const f of FILES) assert.equal(fs.statSync(new URL(`../public/kit/${f}`, import.meta.url)).size, MANIFEST.files[f].bytes, f);
});

test("the page offers every kit file, and every file it links is there", () => {
  for (const f of linked) assert.ok(FILES.includes(f), `/kit/${f} is linked but missing`);
  for (const f of FILES.filter(x => x !== "join-share.png")) assert.ok(linked.includes(f), `${f} isn't offered on /join/`);
  assert.ok(page.includes('content="https://www.{{site.domain}}/kit/join-share.png"'), "the share picture is the og:image");
  // Each badge and sticker comes as SVG and PNG, light and dark.
  const items = new Set(FILES.filter(f => /-(light|dark)\.(svg|png)$/.test(f)).map(f => f.replace(/-(light|dark)\.(svg|png)$/, "")));
  assert.ok(items.size >= 8);
  for (const it of items) for (const tone of ["light", "dark"]) for (const ext of ["svg", "png"]) assert.ok(FILES.includes(`${it}-${tone}.${ext}`), `${it}-${tone}.${ext}`);
});

test("the pictures on the page have their real shape, so nothing moves as they load", () => {
  for (const m of page.matchAll(/<img src="\/kit\/([^"]+)" width="(\d+)" height="(\d+)"/g)) {
    const [, f, w, h] = m, real = MANIFEST.files[f];
    assert.ok(Math.abs(w / h - real.width / real.height) / (real.width / real.height) < 0.02, `${f}: ${w}×${h} vs ${real.width}×${real.height}`);
  }
  for (const m of page.matchAll(/<img (?![^>]*\bwidth=)[^>]*>/g)) assert.fail(`no width: ${m[0]}`);
});

test("the SVGs need no fonts and fetch nothing", () => {
  for (const f of FILES.filter(x => x.endsWith(".svg"))) {
    const s = read(`public/kit/${f}`);
    assert.match(s, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="/, f);
    assert.doesNotMatch(s, /<text\b|<image\b|<script\b|<foreignObject\b|@import|url\(|href=/i, f);
    assert.match(s, /<title>[^<]+<\/title>/, `${f}: a title for screen readers`);
  }
});

test("the LinkedIn pictures are the sizes LinkedIn asks for, and small enough to upload", () => {
  /** From LinkedIn's help pages, 10 Dec 2026: profile background 1584 × 396; Page cover 1512 × 256 (3 MB at most);
      a link's picture 1200 × 627; post pictures at least 1080 wide (5 MB at most). */
  const size = f => [MANIFEST.files[f].width, MANIFEST.files[f].height];
  for (const c of ["lime", "violet"]) {
    assert.deepEqual(size(`linkedin-banner-person-${c}.png`), [1584, 396]);
    assert.deepEqual(size(`linkedin-banner-company-${c}.png`), [1512, 256]);
  }
  for (const k of VERSION_KEYS) assert.deepEqual(size(`linkedin-post-${k}.png`), [1200, 1200]);
  assert.deepEqual(size("join-share.png"), [1200, 627]);
  for (const f of FILES.filter(x => x.endsWith(".png"))) assert.ok(MANIFEST.files[f].bytes < 3e6, `${f} is under 3 MB`);
});

test("the ready-made posts say the versions' own words, and nothing loads from LinkedIn", () => {
  const ids = { business: "postBusiness", work: "postWork", student: "postStudent" };
  for (const k of VERSION_KEYS) {
    const m = page.match(new RegExp(`<div class="ktext" id="${ids[k]}">([\\s\\S]*?)</div>`));
    assert.ok(m, k);
    const words = m[1].replace(/<[^>]+>/g, " ");
    const v = PLEDGE.versions[k];
    assert.ok(v.now.filter(l => words.includes(l)).length >= 4, `${k}: four of its Now lines`);
    assert.ok(words.toLowerCase().includes(v.next.at(-1).toLowerCase().replace(/\.$/, "")), `${k}: its own Next line`);
    assert.ok(words.includes("https://www.wesayhi.ai/join/"), `${k}: the link`);
  }
  assert.doesNotMatch(page, /<iframe|platform\.linkedin\.com|snap\.licdn\.com|<script(?![^>]*src="\/src\/join\.js")/i);
  for (const m of page.matchAll(/<a [^>]*href="https:\/\/www\.linkedin\.com[^"]*"[^>]*>/g)) assert.match(m[0], /rel="noopener"/);
});
