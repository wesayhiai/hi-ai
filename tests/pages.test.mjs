// The section pages (src/data/pages.json, 8 Dec 2026): each dashboard tile and bar stop has a page of its own with a
// landing, made from index.html by scripts/pages.mjs, and the home page keeps only the headline, the dashboard and the
// weekly email. The plan has a page of its own (/plan/, 11 Dec 2026), as does Your apps. These check the pages are
// complete, every link lands, and the kinds of work under the headline match roles.json.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { homeFrom, pageFrom, workFrom, planFrom } from "../scripts/pages.mjs";
import { applyEdition } from "../scripts/editions.mjs";
import { PAGES, pageOf, hrefFor, relativeHref } from "../src/pages.js";
import EDITIONS from "../src/data/editions.json" with { type: "json" };
import ROLES from "../src/data/roles.json" with { type: "json" };
import { WORK, workHref } from "../src/work.js";
import { planHref } from "../src/planpage.js";
import { appsHref } from "../src/yourapps.js";

const read = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const src = read("index.html");
const KEYS = Object.keys(PAGES.pages);
const EDS = Object.entries(EDITIONS.editions);
const ROLE_KEYS = Object.keys(WORK);
// Every page the build makes: [label, html, page key, edition key]. A kind of work's page has no page key.
const BUILT = [["home", homeFrom(src), "", ""], ...KEYS.map(k => [k, pageFrom(src, k), k, ""]),
  ...ROLE_KEYS.map(r => [workHref(r), workFrom(src, r), "", ""]), [planHref(), planFrom(src), "", ""]];
for (const [ek, ed] of EDS) {
  const e = applyEdition(src, ek, ed), edition = { key: ek, name: ed.name, place: ed.place };
  BUILT.push([`${ek} home`, homeFrom(e, ek), "", ek], ...KEYS.map(k => [`${ek}/${k}`, pageFrom(e, k, edition), k, ek]),
    ...ROLE_KEYS.map(r => [workHref(r, ek), workFrom(e, r, edition), "", ek]), [planHref(ek), planFrom(e, edition), "", ek]);
}
// Paths a link may go to: home, each page, each kind of work's, each edition's, and the other pages.
const PATHS = new Set(["/", "/how-it-works/", "/privacy/", "/join/", ...KEYS.map(k => `/${k}/`), ...ROLE_KEYS.map(r => workHref(r)), planHref(), appsHref()]);
for (const [ek] of EDS) {
  PATHS.add(`/${ek}/`);
  PATHS.add(planHref(ek));
  PATHS.add(appsHref(ek));
  for (const k of KEYS) PATHS.add(`/${ek}/${k}/`);
  for (const r of ROLE_KEYS) PATHS.add(workHref(r, ek));
}

test("pages.json: every page is complete, its sections exist, and it has its stubs", () => {
  /** A missing stub means no page at that path; a missing section would stop the build. */
  for (const [k, p] of Object.entries(PAGES.pages)) {
    assert.match(k, /^[a-z][a-z0-9-]*$/, `${k}: path`);
    for (const f of ["nav", "kicker", "title", "description"]) assert.ok(typeof p[f] === "string" && p[f].trim(), `${k}.${f}`);
    assert.ok(p.sections.length >= 1, `${k}: sections`);
    for (const id of [p.head, ...p.sections].filter(Boolean)) assert.match(src, new RegExp(`\\n<(section|div) [^>]*\\bid="${id}"`), `${k}: #${id}`);
    assert.ok(fs.existsSync(new URL(`../${k}/index.html`, import.meta.url)), `${k}/index.html stub`);
    for (const [ek] of EDS) assert.ok(fs.existsSync(new URL(`../${ek}/${k}/index.html`, import.meta.url)), `${ek}/${k}/index.html stub`);
  }
});

test("the section bar is the pages, in the same order and words", () => {
  /** The owner: "the dashboard links should lead to pages not linked down the page". Every bar stop is a page, and
      every page is a bar stop unless pages.json says "bar": false (the pro page: the bar is three by three on phones). */
  const bar = src.match(/<nav class="cats"[\s\S]*?<\/nav>/)[0];
  const stops = [...bar.matchAll(/data-go="([\w-]+)">([^<]*)</g)].map(m => [pageOf(m[1]), m[2]]);
  assert.deepEqual(stops, KEYS.filter(k => PAGES.pages[k].bar !== false).map(k => [k, PAGES.pages[k].nav]));
});

test("hrefFor gives each part's page, and relativeHref the same from a folder down", () => {
  /** Links from the dashboard, the plan and the ads all go through these. */
  assert.equal(hrefFor("weekly"), "/this-week/");
  assert.equal(hrefFor("news"), "/good-to-know/#news");
  assert.equal(hrefFor("more"), "/good-to-know/");
  assert.equal(hrefFor("review-claude"), "/tools/#review-claude");
  assert.equal(hrefFor("local", "mallorca"), "/mallorca/near-you/");
  assert.equal(hrefFor("ask"), "/#ask");
  assert.equal(hrefFor("ask", "mallorca"), "/mallorca/#ask");
  assert.equal(hrefFor("nothing-here"), null);
  assert.equal(hrefFor("plan"), "/plan/", "the plan is a page of its own");
  assert.equal(hrefFor("plan", "mallorca"), "/mallorca/plan/");
  assert.equal(hrefFor("pl-how"), "/plan/#pl-how");
  assert.equal(relativeHref("/this-week/", 0), "this-week/index.html");
  assert.equal(relativeHref("/good-to-know/#news", 2), "../../good-to-know/index.html#news");
  assert.equal(relativeHref("/", 1), "../index.html");
  assert.equal(relativeHref("https://example.com/", 1), "https://example.com/");
});

test("the home page keeps the headline, the dashboard and the weekly email, and nothing under them", () => {
  /** The sections live on their pages now; the home page links to them. The try prompts stay as a template for TRY.
      The plan and the answers sheet moved to the plan page (11 Dec 2026). */
  const home = BUILT[0][1];
  for (const id of ["dash", "steps", "sit", "newsletter"]) assert.ok(home.includes(` id="${id}"`), `#${id}`);
  for (const id of ["plan", "aisec", "ov", "plForm", "weekly", "listen", "learn", "latest-tools", "communities", "local", "pledge", "worries", "news", "help"]) {
    assert.ok(!home.includes(` id="${id}"`), `#${id} should be on its page`);
  }
  const tpl = home.match(/<template id="tryTpl">([\s\S]*?)<\/template>/)?.[1] ?? "";
  assert.equal([...tpl.matchAll(/<article class="mcard tp">/g)].length, 3, "the three try prompts");
  assert.ok(!/<section [^>]*id="try"/.test(home), "no Try it section");
  assert.equal([...home.matchAll(/class="ad /g)].length, 1, "one ad");
});

test("every page: one h1, a landing on section pages, its sections, its title, and links that land", () => {
  /** A link to a part that's on another page must go to that page; a link to nowhere is a dead end. */
  for (const [label, h, key, ek] of BUILT) {
    assert.equal([...h.matchAll(/<h1[ >]/g)].length, 1, `${label}: one h1`);
    if (key) {
      const p = PAGES.pages[key];
      assert.match(h, /<section class="land" aria-labelledby="([\w-]+)">[\s\S]*?<h1 id="\1">/, `${label}: landing`);
      assert.match(h, new RegExp(`<html lang="en"[^>]* data-page="${key}">`), `${label}: data-page`);
      assert.ok(h.includes(`<title>${p.title} | HI AI`), `${label}: title`);
      for (const id of p.sections) assert.ok(h.includes(` id="${id}"`), `${label}: #${id}`);
      if (p.bar !== false) assert.match(h, new RegExp(`<a href="${hrefFor(p.sections[0], ek).replace(/[/]/g, "\\/")}" aria-current="page">`), `${label}: bar marks the page`);
    }
    for (const [, id] of h.matchAll(/<a [^>]*?href="#([\w-]+)"/g)) assert.ok(h.includes(` id="${id}"`), `${label}: #${id} isn't on the page`);
    for (const [, path] of h.matchAll(/<a [^>]*?href="(\/[^"#]*)(?:#[^"]*)?"/g)) assert.ok(PATHS.has(path), `${label}: ${path} isn't a page`);
    const ids = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], `${label}: repeated ids`);
  }
});

test("a section's own heading becomes its page's h1 rather than repeating under it", () => {
  /** Two headings saying the same thing one under the other read as a mistake. */
  const h = pageFrom(src, "this-week");
  assert.equal([...h.matchAll(/This week in AI<\/h[12]>/g)].length, 1);
  assert.ok(!/<section class="weekly" id="weekly">\n {2}<div class="sechead">/.test(h));
});

test("the kinds of work under the headline are the roles, in place of the line", () => {
  /** The owner: "have the industries under the headline, instead of the subcopy, when clicked the content is tailored
      to that profession, broadly for now". Each button is a role main.js can tailor to; "Something else" isn't one. */
  assert.ok(!src.includes('<p class="lede">'), "the line under the headline is gone");
  const works = [...src.matchAll(/data-work="([\w-]+)"/g)].map(m => m[1]);
  assert.deepEqual(works, Object.keys(ROLES).filter(k => k !== "other"));
  const main = read("src/main.js");
  for (const f of ["function pickWork", "function showWork", "sessionStorage.setItem(WORK_KEY", "renderDTry(work)", "role: work || \"other\""]) {
    assert.ok(main.includes(f), `main.js: ${f}`);
  }
});

test("a tool's review has an id of its own", () => {
  /** tool-<slug> is taken by the question sheet's tool checkboxes; a link to the review landed on a hidden checkbox. */
  const main = read("src/main.js");
  assert.match(main, /const toolId = t => `review-\$\{t\.slug\}`/);
});

test("a section page waits for its lists, but never for long", () => {
  /** Drawn empty, the lists near the top would jump as they fill. If the script fails, everything shows anyway. */
  const css = read("src/styles.css");
  assert.match(css, /@media \(scripting:enabled\)\{\n {2}html\[data-page\]:not\(\[data-ready\]\) main>\.page[^{]*\{visibility:hidden;animation:shownow 0s 2s forwards\}/);
  assert.match(css, /@keyframes shownow\{to\{visibility:visible\}\}/);
  assert.match(read("src/main.js"), /document\.documentElement\.dataset\.ready = "";\s*$/);
});

test("Help near you's \"I work in\" is buttons, one per place in local.json, and no dropdown is left on the site", async () => {
  const { default: LOCAL } = await import("../src/data/local.json", { with: { type: "json" } });
  const local = pageFrom(src, "near-you");
  const chips = [...local.matchAll(/<input type="radio" name="loc2" value="([^"]+)"><span>([^<]+)<\/span>/g)].map(m => [m[1], m[2]]);
  assert.deepEqual(chips, Object.entries(LOCAL.places), "the buttons match local.json, in its order");
  assert.ok(!/ checked/.test(local.match(/<div class="chips" id="loc2">[\s\S]*?<\/div>/)[0]), "the page script picks the place, not the HTML");
  for (const [label, html] of BUILT) assert.ok(!/<select\b/.test(html), `${label} has no dropdown`);
});
