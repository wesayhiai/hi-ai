// Fonts: the stand-ins for Figtree (src/font-fallbacks.css) are loaded, used, cover every weight once, stay local and
// within Figtree's own characters, and were measured at every weight the CSS asks for. Without them the headline
// re-wraps when Figtree arrives and the page jumps (about 0.05 on phones before 8 Dec 2026). The jump itself is
// measured in a real browser by scripts/layout-shift.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const FALLBACKS = read("src/font-fallbacks.css");
const STYLES = read("src/styles.css");
const FAMILIES = ["Figtree Fallback", "Figtree Fallback Roboto"];

/* Every @font-face in the stand-ins file, with the parts the tests look at. */
function faces() {
  return [...FALLBACKS.matchAll(/@font-face\{([^}]*)\}/g)].map(([, body]) => {
    const get = k => body.match(new RegExp(`(?:^|;)${k}:([^;]+)`))?.[1];
    const [from, to] = get("font-weight").split(" ").map(Number);
    return { body, family: get("font-family").replace(/'/g, ""), src: get("src"), from, to, size: parseFloat(get("size-adjust")), range: get("unicode-range") };
  });
}

test("fonts.js loads the stand-ins before the site's styles", () => {
  const js = read("src/fonts.js");
  const at = js.indexOf('import "./font-fallbacks.css"');
  assert.ok(at > 0, "src/fonts.js should import ./font-fallbacks.css");
  assert.ok(at < js.indexOf('import "./styles.css"'), "import the stand-ins before styles.css");
});

test("--display and --body try the stand-ins right after Figtree, before the system font", () => {
  for (const token of ["--display", "--body"]) {
    const stack = STYLES.match(new RegExp(`${token}:([^;]+);`))?.[1];
    assert.ok(stack, `${token} is defined`);
    const names = stack.split(",").map(s => s.trim().replace(/'/g, ""));
    assert.deepEqual(names.slice(0, 4), ["Figtree Variable", "Figtree", ...FAMILIES], `${token}: ${stack}`);
  }
});

test("each stand-in covers every weight from 1 to 1000 exactly once", () => {
  for (const family of FAMILIES) {
    const list = faces().filter(f => f.family === family).sort((a, b) => a.from - b.from);
    assert.ok(list.length > 0, `${family}: no faces`);
    assert.equal(list[0].from, 1, `${family} starts at weight 1`);
    assert.equal(list.at(-1).to, 1000, `${family} ends at weight 1000`);
    for (let i = 1; i < list.length; i++) assert.equal(list[i].from, list[i - 1].to + 1, `${family}: gap or overlap at ${list[i].from}`);
  }
});

test("the stand-ins are local fonts only, sized sensibly, and only for Figtree's own characters", () => {
  /** Figtree's coverage, so text in other scripts (a plan in Russian, say) still falls to the system font. */
  const figtree = read("node_modules/@fontsource-variable/figtree/wght.css");
  const range = [...figtree.matchAll(/unicode-range:\s*([^;]+);/g)].map(m => m[1].trim()).join(",");
  for (const f of faces()) {
    const at = `${f.family} ${f.from}-${f.to}`;
    assert.ok(FAMILIES.includes(f.family), `${at}: unknown family`);
    assert.match(f.src, /^local\('[^']+'\)(,local\('[^']+'\))*$/, `${at}: local() fonts only, never a download`);
    assert.ok(f.size >= 85 && f.size <= 115, `${at}: size-adjust ${f.size}% looks wrong`);
    for (const k of ["ascent-override", "descent-override", "line-gap-override"]) assert.ok(f.body.includes(`${k}:`), `${at}: ${k}`);
    assert.equal(f.range, range, `${at}: unicode-range should be Figtree's`);
  }
});

test("every font weight in styles.css was measured for the stand-ins", () => {
  /** A new weight would get its neighbour's size and could re-wrap: add it to WEIGHTS in scripts/font-fallbacks.mjs. */
  const measured = FALLBACKS.match(/Measured at weights: ([\d, ]+)\./)[1].split(", ").map(Number);
  const used = new Set([...STYLES.matchAll(/font-weight:(\d+)/g)].map(m => Number(m[1])));
  for (const w of used) assert.ok(measured.includes(w), `weight ${w} is used in styles.css but not measured: add it to WEIGHTS in scripts/font-fallbacks.mjs and run it`);
});

test("the build preloads Figtree", () => {
  /** The plugin itself stops the build if the file is missing; this checks it's switched on. */
  const config = read("vite.config.js");
  assert.match(config, /plugins:\s*\[[^\]]*preloadFont\(\)/, "preloadFont() in vite.config.js plugins");
});
