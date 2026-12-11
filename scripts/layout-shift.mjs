// Measures how much the built pages move as they load (Chrome's layout-shift score), in headless Chrome, at phone and
// desktop widths, with the live CSP. Exit 1 if any page's load shift is 0.01 or more.
//
//   npm run build && node scripts/layout-shift.mjs [--font-delay=600] [--reduced-motion] [--kept=hospitality] [/path/ …]
//
// "Load" is the first second, before the home page's top line starts to unfold (src/unfold.js, 1.1 s in). The unfold
// itself moves letters on purpose, so it's reported apart, as "later". --font-delay holds every font file back by that
// many ms, as a slow connection would, so the first paint has to use the stand-in fonts (src/font-fallbacks.css).
// --kept=<kind of work> loads as a return visitor whose device kept that choice (src/askwork.js), so the page tailors
// itself as it loads; without it, a first visit, where the "What's your work?" pop-up opens (in the top layer, so it
// moves nothing).
import { serveDist, chromium } from "./serve-dist.mjs";

const args = process.argv.slice(2);
const fontDelay = Number(args.find(a => a.startsWith("--font-delay="))?.split("=")[1] || 0);
const reducedMotion = args.includes("--reduced-motion") ? "reduce" : "no-preference";
const kept = args.find(a => a.startsWith("--kept="))?.split("=")[1] || "";
const paths = args.filter(a => a.startsWith("/"));
const PATHS = paths.length ? paths : ["/", "/mallorca/"];
const WIDTHS = [390, 1440];
const LOAD_MS = 1000;
const LIMIT = 0.01;

/* Describe the nodes a shift moved, briefly, e.g. "P.lede". */
const describe = () => {
  window.__shifts = [];
  new PerformanceObserver(list => {
    for (const e of list.getEntries()) {
      if (e.hadRecentInput) continue;
      const nodes = e.sources.map(s => {
        const n = s.node;
        if (!n) return "?";
        const cls = typeof n.className === "string" && n.className ? `.${n.className.trim().split(/\s+/).join(".")}` : "";
        return `${n.nodeName}${n.id ? `#${n.id}` : ""}${cls}`;
      });
      window.__shifts.push({ value: e.value, at: Math.round(e.startTime), nodes });
    }
  }).observe({ type: "layout-shift", buffered: true });
};

const site = await serveDist(new URL("../dist/", import.meta.url).pathname, { fontDelay });
const browser = await (await chromium()).launch();
let worst = 0;
console.log(`font delay ${fontDelay} ms, motion ${reducedMotion}${kept ? `, kept work ${kept}` : ""}`);
for (const path of PATHS) {
  for (const width of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : 900 }, reducedMotion });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(String(e)));
    page.on("console", m => { if (m.type() === "error" && !/status of 404/.test(m.text())) errors.push(m.text()); });
    await page.addInitScript(describe);
    if (kept) await page.addInitScript(k => localStorage.setItem("hiaiWork", k), kept);
    await page.goto(site.origin + path, { waitUntil: "load" });
    await page.waitForTimeout(2500 + fontDelay);
    const shifts = await page.evaluate(() => window.__shifts);
    await ctx.close();
    const load = shifts.filter(s => s.at < LOAD_MS);
    const later = shifts.filter(s => s.at >= LOAD_MS);
    const sum = list => list.reduce((a, s) => a + s.value, 0);
    worst = Math.max(worst, sum(load));
    console.log(`${path.padEnd(12)} ${String(width).padStart(4)}px  load ${sum(load).toFixed(4)}  later ${sum(later).toFixed(4)}`);
    for (const s of load) console.log(`    ${s.value.toFixed(4)} at ${s.at} ms: ${[...new Set(s.nodes)].join(", ")}`);
    for (const e of errors) console.log(`    error: ${e}`);
  }
}
await browser.close();
site.close();
console.log(worst < LIMIT ? `OK: every load shift is under ${LIMIT}.` : `Too much: a load shift of ${worst.toFixed(4)} (limit ${LIMIT}).`);
process.exit(worst < LIMIT ? 0 : 1);
