// Writes src/font-fallbacks.css: stand-in faces for Figtree, made from fonts the visitor already has, sized so text
// takes the same room before and after Figtree arrives. Without them the page first draws in the system font, then
// Figtree swaps in and the headline and lede re-wrap, pushing everything under them down (a layout shift of about
// 0.02 to 0.05 on phones, 8 Dec 2026).
//
// How: in headless Chrome, measure the site's own visible text (the home page and every edition) in Figtree at each
// weight the CSS uses, and in Arial and Roboto; size-adjust is the ratio of the widths, so lines break in the same
// places. The ascent, descent and line-gap overrides give the stand-in Figtree's vertical metrics. Arial's faces also
// list Liberation Sans and Arimo, which have Arial's metrics (Linux, ChromeOS); Roboto is for Android, which has no
// Arial. A face the device lacks is skipped and the next one in the font stack is tried, ending at system-ui, as
// before. The unicode-range is Figtree's own, so text in scripts Figtree doesn't have (Cyrillic, say) still goes to
// the system font.
//
// Run after a build when the font, its version or the weights in the CSS change:
//   npm run build && node scripts/font-fallbacks.mjs
import { readFile, writeFile } from "node:fs/promises";
import { serveDist, chromium } from "./serve-dist.mjs";
import EDITIONS from "../src/data/editions.json" with { type: "json" };

const DIST = new URL("../dist/", import.meta.url).pathname;
const OUT = new URL("../src/font-fallbacks.css", import.meta.url);
const FIGTREE_CSS = new URL("../node_modules/@fontsource-variable/figtree/wght.css", import.meta.url);

// The Figtree weights in src/styles.css, and the weight band each one stands for (up to the midpoint of the next).
const WEIGHTS = [300, 400, 500, 600, 700, 800, 850, 900];
// From 550 up the stand-in is the bold face, as a browser would pick for a missing semibold.
const BOLD_FROM = 550;
const STANDINS = {
  "Figtree Fallback": {
    regular: ["Arial", "ArialMT", "Liberation Sans", "LiberationSans-Regular", "Arimo", "Arimo-Regular"],
    bold: ["Arial Bold", "Arial-BoldMT", "Liberation Sans Bold", "LiberationSans-Bold", "Arimo Bold", "Arimo-Bold"],
  },
  "Figtree Fallback Roboto": {
    regular: ["Roboto", "Roboto-Regular", "Roboto Regular"],
    bold: ["Roboto Bold", "Roboto-Bold"],
  },
};

const pct = v => `${(v * 100).toFixed(2)}%`;
const src = names => names.map(n => `local('${n}')`).join(",");

const site = await serveDist(DIST);
const browser = await (await chromium()).launch();
const page = await browser.newPage();

let sample = "";
for (const path of ["/", ...Object.keys(EDITIONS.editions).map(k => `/${k}/`)]) {
  await page.goto(site.origin + path, { waitUntil: "load" });
  sample += await page.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
}
const figtreeFile = await page.evaluate(async () => {
  const sheet = [...document.styleSheets].find(s => [...s.cssRules].some(r => r.cssText.includes("figtree-latin-wght-normal")));
  const rule = [...sheet.cssRules].find(r => r.cssText.includes("figtree-latin-wght-normal"));
  return new URL(rule.style.getPropertyValue("src").match(/url\("?([^")]+)"?\)/)[1], sheet.href).href;
});

const m = await page.evaluate(async ({ figtreeFile, sample, WEIGHTS, STANDINS }) => {
  const add = async (family, source, weight) => { const f = new FontFace(family, source, { weight }); await f.load(); document.fonts.add(f); };
  await add("Measure Figtree", `url(${figtreeFile})`, "300 900");
  const c = document.createElement("canvas").getContext("2d");
  const measure = (family, weight) => {
    c.font = `${weight} 1000px '${family}'`;
    const t = c.measureText(sample);
    return { width: t.width, ascent: t.fontBoundingBoxAscent / 1000, descent: t.fontBoundingBoxDescent / 1000 };
  };
  // line-height: normal is ascent + descent + line gap, so the gap is what's left over.
  const lineGap = (family, { ascent, descent }) => {
    const d = Object.assign(document.createElement("div"), { textContent: "Hxg" });
    d.style.font = `400 1000px '${family}'`;
    d.style.lineHeight = "normal";
    document.body.append(d);
    const h = d.getBoundingClientRect().height / 1000;
    d.remove();
    return Math.max(0, h - ascent - descent);
  };
  const fig = Object.fromEntries(WEIGHTS.map(w => [w, measure("Measure Figtree", w)]));
  fig.lineGap = lineGap("Measure Figtree", fig[400]);
  const out = { fig, standins: {} };
  for (const [family, faces] of Object.entries(STANDINS)) {
    const fam = `Measure ${family}`;
    try {
      await add(fam, faces.regular.map(n => `local('${n}')`).join(","), "400");
      await add(fam, faces.bold.map(n => `local('${n}')`).join(","), "700");
    } catch {
      out.standins[family] = null; // not on this machine
      continue;
    }
    out.standins[family] = { regular: measure(fam, 400), bold: measure(fam, 700) };
  }
  return out;
}, { figtreeFile, sample, WEIGHTS, STANDINS });

await browser.close();
site.close();

const missing = Object.entries(m.standins).filter(([, v]) => !v).map(([k]) => k);
if (missing.length) throw new Error(`These stand-in fonts aren't on this machine, so they can't be measured: ${missing.join(", ")}`);

// Figtree's own coverage, so the stand-ins never take over characters Figtree doesn't have.
const ranges = [...(await readFile(FIGTREE_CSS, "utf8")).matchAll(/unicode-range:\s*([^;]+);/g)].map(r => r[1].trim());
const unicodeRange = ranges.join(",");

const { fig } = m;
const lines = [];
for (const [family, faces] of Object.entries(STANDINS)) {
  WEIGHTS.forEach((w, i) => {
    const from = i === 0 ? 1 : (WEIGHTS[i - 1] + w) / 2;
    const to = i === WEIGHTS.length - 1 ? 1000 : (w + WEIGHTS[i + 1]) / 2 - 1;
    const bold = w >= BOLD_FROM;
    const s = fig[w].width / m.standins[family][bold ? "bold" : "regular"].width;
    lines.push(
      `@font-face{font-family:'${family}';src:${src(faces[bold ? "bold" : "regular"])};font-weight:${from} ${to};` +
        `size-adjust:${pct(s)};ascent-override:${pct(fig[400].ascent / s)};descent-override:${pct(fig[400].descent / s)};` +
        `line-gap-override:${pct(fig.lineGap / s)};unicode-range:${unicodeRange}}`,
    );
  });
}

const css = `/* Stand-ins for Figtree while it loads: Arial (or Liberation Sans or Arimo, which share its metrics), then Roboto
   for Android, each sized to take the same room as Figtree at that weight, so nothing moves when Figtree arrives.
   Made by scripts/font-fallbacks.mjs from ${sample.length.toLocaleString("en-GB")} characters of the site's own text. Don't edit by hand: run
   it again after a build if the font or the weights in styles.css change. Used in --display and --body (styles.css).
   Measured at weights: ${WEIGHTS.join(", ")}. */
${lines.join("\n")}
`;
await writeFile(OUT, css);
console.log(`Wrote src/font-fallbacks.css (${lines.length} faces).`);
for (const [family] of Object.entries(STANDINS))
  console.log(family, WEIGHTS.map(w => `${w}: ${pct(fig[w].width / m.standins[family][w >= BOLD_FROM ? "bold" : "regular"].width)}`).join("  "));
