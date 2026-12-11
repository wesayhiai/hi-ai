// Your apps (src/plan/stack.js, src/data/stack.json, src/yourapps.js, 11 Dec 2026): every feature and price has its
// maker's page, a date and a Keep in mind; the AI already in someone's apps comes first; one paid step at most, never
// over budget; nothing whose source rules out their plan or country; US-only goes under Leave out for now; rolling-out
// and beta features say so and name the plans; the page is complete; and nothing is sent, logged or kept.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { STACK as S, APP_KEYS, checkStackAnswers, buildStack, planNote, fromPlan } from "../src/plan/stack.js";
import { appsHref, appsLanding, appsSections, stackHtml, offerHtml, planCardHtml, APPS_PATH, APPS_SECTIONS } from "../src/yourapps.js";
import { appsFrom } from "../scripts/pages.mjs";
import { applyEdition } from "../scripts/editions.mjs";
import EDITIONS from "../src/data/editions.json" with { type: "json" };
import ROLES from "../src/data/roles.json" with { type: "json" };
import LOCAL from "../src/data/local.json" with { type: "json" };
import TOOLS from "../src/data/tools.json" with { type: "json" };
import OPTIONS from "../src/data/options.json" with { type: "json" };

const read = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TODAY = new Date().toISOString().slice(0, 10);
const TOOL = Object.fromEntries(TOOLS.tools.map(t => [t.slug, t]));
const PLACES = Object.keys(LOCAL.places);
const TRACKING = /[?&](utm_|ref=|tag=|aff|affiliate|partner|irclickid|clickid|subid)/i;
const BANNED = /plain English|human intelligence|game.?chang|supercharg|unlock|revolutionar|best.in.class|power.?up|harness|put AI to work|\bcoach|AI tools?\b/i;

/* Every combination worth checking: each kind of work, place, budget and level, with a spread of app sets. */
const APP_SETS = [
  [],
  [{ key: "google", paid: false }],
  [{ key: "google", paid: true }, { key: "canva", paid: false }, { key: "chatgpt", paid: false }],
  [{ key: "adobe" }, { key: "figma", paid: false }, { key: "chatgpt", paid: false }],
  [{ key: "adobe" }, { key: "figma", paid: true }, { key: "claude", paid: true }, { key: "framer", paid: true }],
  [{ key: "xero" }, { key: "quickbooks" }, { key: "dext" }, { key: "m365", paid: true }, { key: "claude", paid: true }],
  [{ key: "square", paid: false }, { key: "lightspeed" }, { key: "google", paid: true }, { key: "chatgpt", paid: true }],
  [{ key: "notion", paid: false }, { key: "asana", paid: false }, { key: "gemini", paid: false }, { key: "copilot", paid: false }],
  [{ key: "jobber" }, { key: "servicem8", paid: false }, { key: "zendesk" }, { key: "m365", paid: false }],
  APP_KEYS.map(key => ({ key, paid: true })),
  APP_KEYS.map(key => ({ key, paid: false })),
];
const ALL = [];
for (const role of Object.keys(ROLES)) for (const place of PLACES) for (const budget of Object.keys(S.budgets))
  for (const experience of Object.keys(S.levels)) for (const apps of APP_SETS) ALL.push({ role, place, budget, experience, apps });
const stackFor = raw => {
  const r = checkStackAnswers(raw);
  assert.ok(r.ok, JSON.stringify(r.why));
  return [r.answers, buildStack(r.answers)];
};

test("every feature says where it is, who gets it, one Keep in mind, and its maker's page with a date", () => {
  /** The owner: "check every feature against the maker's own page or release notes, with a date and plan or region
      limits". A tile with a gap would ask people to trust us instead of the source. */
  for (const [k, f] of Object.entries(S.features)) {
    assert.ok(Object.hasOwn(S.apps, f.app), `${k}: app`);
    for (const field of ["name", "short", "in", "who", "keep"]) assert.ok(typeof f[field] === "string" && f[field].trim(), `${k}.${field}`);
    assert.ok(f.use?.default?.trim(), `${k}.use.default`);
    assert.ok(["any", "paid"].includes(f.plan), `${k}.plan`);
    assert.ok(["new", "nov", "pro"].includes(f.level), `${k}.level`);
    if (f.src) {
      assert.ok(f.src.length >= 1 && f.src.every(s => s.name.trim() && s.url), `${k}: sources`);
      assert.match(f.date, DAY, `${k}: date`);
      assert.ok(f.date <= TODAY, `${k}: date in the future`);
    } else assert.ok(TOOL[f.tool], `${k}: either its own sources or a reviewed tool's`);
    if (f.places) {
      assert.ok(f.places.every(p => PLACES.includes(p)), `${k}: places`);
      assert.ok(f.elsewhere?.trim(), `${k}: what it says everywhere else`);
    }
  }
});

test("rolling-out and beta features say so, and name the plans", () => {
  /** The owner's pick 8: "show rolling-out and beta features with that label and the plans named". */
  for (const [k, f] of Object.entries(S.features).filter(([, f]) => f.status)) {
    assert.ok(["Rolling out", "Beta"].includes(f.status), `${k}: status`);
    assert.notEqual(f.plansNamed, false, `${k}: plans named`);
    assert.match(f.who, /Business|Essentials|Professional|Starter|Pro|plan/, `${k}: the plans`);
  }
  const [, s] = stackFor({ role: "hospitality", place: "es", budget: "100", experience: "weekly", apps: [{ key: "google", paid: true }] });
  const agent = s.already.find(x => x.key === "wsAgent");
  assert.equal(agent?.status, "Rolling out");
  assert.match(stackHtml(s), /<span class="yast">Rolling out<\/span>/);
});

test("links are plain https, with no affiliate or tracking code", () => {
  /** The service's first rule: no affiliate links. */
  const urls = [...JSON.stringify(S).matchAll(/"url": ?"([^"]+)"/g)].map(m => m[1]);
  assert.ok(urls.length > 20);
  for (const url of urls) {
    assert.match(url, /^https:\/\/[^\s"<>]+$/, url);
    assert.doesNotMatch(url, TRACKING, url);
  }
});

test("the words follow the tone rules", () => {
  /** Warm and plain, never hype, never "a tool" for AI itself, never servant words, and never "plain English". */
  const text = JSON.stringify(S) + read("src/yourapps.js") + read("src/plan/stack.js");
  assert.doesNotMatch(text.replace(/tools\.json|TOOLS|toolSrc|\.tool\b|"tool"|tool:|tools:|data\/tools/g, ""), BANNED);
});

test("the answers are checked, and an app with no free plan counts as paid", () => {
  /** Anything else would build a stack from answers nobody gave. */
  assert.equal(checkStackAnswers(null).ok, false);
  assert.equal(checkStackAnswers({ role: "nobody", place: "uk", budget: "0", experience: "never", apps: [] }).ok, false);
  assert.equal(checkStackAnswers({ role: "dev", place: "uk", budget: "0", experience: "never", apps: [{ key: "myspace" }] }).ok, false);
  assert.equal(checkStackAnswers({ role: "dev", place: "uk", budget: "0", experience: "never", apps: [{ key: "figma" }, { key: "figma" }] }).ok, false);
  const r = checkStackAnswers({ role: "finance", place: "uk", budget: "0", experience: "never", apps: [{ key: "xero", paid: false }, { key: "figma" }] });
  assert.deepEqual(r.answers.apps, [{ key: "xero", paid: true }, { key: "figma", paid: false }]);
  assert.deepEqual(Object.keys(S.budgets), Object.keys(OPTIONS.budget), "the same budgets as the plan");
  assert.deepEqual(Object.keys(S.levels), Object.keys(OPTIONS.experience), "the same levels as the plan");
});

test("one paid step at most, never over budget, never while starting, never a second paid assistant", () => {
  /** "Start free, or with what people already pay for", and the owner's money model: free stacks at every level. */
  for (const raw of ALL) {
    const [a, s] = stackFor(raw);
    if (!s.paid) { assert.ok(s.paidNone.trim()); continue; }
    const c = S.paid.find(p => p.key === s.paid.key);
    assert.ok(c.monthly <= S.budgets[a.budget].cap, `${s.paid.key} over budget ${a.budget}`);
    assert.notEqual(s.level, "new", "no paid step for someone new");
    assert.ok(!(c.assistant && a.apps.some(x => S.apps[x.key].assistant && x.paid)), "a second paid assistant");
    assert.match(s.cost.line, /with the paid step/);
  }
});

test("nothing shows as theirs when its source rules out their plan or country", () => {
  /** "Don't claim a feature you haven't confirmed." Elsewhere it's Couldn't confirm, or Leave out for now when the
      source says it's only for one country (the owner's pick 7). */
  for (const raw of ALL) {
    const [a, s] = stackFor(raw);
    const pays = new Map(a.apps.map(x => [x.key, x.paid]));
    for (const x of s.already.filter(i => i.kind === "feature")) {
      const f = S.features[x.key];
      assert.ok(pays.has(f.app), `${x.key}: an app they don't use`);
      if (f.places) assert.ok(f.places.includes(a.place), `${x.key} shown in ${a.place}`);
      if (f.plan === "paid") assert.equal(pays.get(f.app), true, `${x.key} on a free plan`);
    }
    for (const [k, f] of Object.entries(S.features)) {
      if (!f.onlyThere || !pays.has(f.app) || f.places.includes(a.place) || s.level !== "pro") continue;
      assert.ok(s.out.some(o => o.name === f.name), `${k}: under Leave out for now in ${a.place}`);
    }
  }
});

test("every tile in a stack has what it's for, who gets it or its price, a Keep in mind and a dated https source", () => {
  /** The same for the AI in their apps, what's free to add and the paid step. */
  for (const raw of ALL) {
    const [, s] = stackFor(raw);
    for (const x of [...s.already, ...s.free, ...(s.paid ? [s.paid] : [])]) {
      for (const f of ["name", "use", "who", "keep"]) assert.ok(x[f]?.trim(), `${x.key}.${f}`);
      assert.ok(x.src.length && x.src.every(l => /^https:\/\//.test(l.url)), `${x.key}: source`);
      assert.match(x.date, DAY, `${x.key}: date`);
    }
    for (const n of s.nc) assert.match(n.url, /^https:\/\//);
    assert.ok(s.setup.length >= 1 && s.setup.length <= 3, "set up first");
    assert.ok(s.out.length <= 3 && s.links.length >= 1 && s.links.length <= 3);
    assert.ok(s.words.length >= 1 && s.words.length <= 2);
    assert.equal(s.checks.length > 0, s.level === "pro", "checkpoints for people using AI weekly");
    assert.ok(s.already.filter(x => x.kind === "feature").length <= { new: 2, nov: 4, pro: 5 }[s.level]);
  }
});

test("the nine examples from the preview come out as they did", () => {
  /** The stacks the owner saw (11 Dec 2026), now built by the rules. */
  const [, desNov] = stackFor({ role: "designer", place: "es", budget: "20", experience: "dabbled", apps: [{ key: "adobe" }, { key: "figma", paid: false }, { key: "chatgpt", paid: false }] });
  assert.deepEqual(desNov.already.map(x => x.key), ["psFill", "figmaImg", "chatgpt"]);
  assert.ok(desNov.nc.some(n => n.title === "The Figma agent on the free plan"), "the agent's pages disagree on Starter");
  assert.equal(desNov.paid.key, "figmaPro");
  const [, cafePro] = stackFor({ role: "hospitality", place: "pm", budget: "100", experience: "weekly", apps: [{ key: "google", paid: true }, { key: "square", paid: false }, { key: "chatgpt", paid: true }] });
  assert.ok(cafePro.nc.some(n => n.title === "Square AI in Square"), "Square AI is UK-only in our source");
  assert.ok(cafePro.out.some(o => o.name === "Squaremates"), "Squaremates is US-only");
  const [, bookNew] = stackFor({ role: "finance", place: "uk", budget: "0", experience: "never", apps: [{ key: "xero" }, { key: "m365", paid: true }] });
  assert.deepEqual(bookNew.already.map(x => x.key).sort(), ["copilotChat", "jax"]);
  assert.equal(bookNew.free.length, 0, "Xero and Microsoft 365 already have AI in them");
  assert.equal(bookNew.cost.now, "£0");
  const [, bookPro] = stackFor({ role: "finance", place: "uk", budget: "500", experience: "weekly", apps: [{ key: "xero" }, { key: "quickbooks" }, { key: "dext" }, { key: "m365", paid: true }, { key: "claude", paid: true }] });
  assert.ok(bookPro.nc.some(n => /QuickBooks/.test(n.title)), "QuickBooks invoices are on Intuit's US site only");
  assert.ok(bookPro.out.some(o => o.name === "QuickBooks in Claude"), "QuickBooks in Claude is US-only");
  const [, xeroEs] = stackFor({ role: "finance", place: "es", budget: "0", experience: "never", apps: [{ key: "xero" }] });
  assert.ok(!xeroEs.already.some(x => x.key === "jax") && xeroEs.nc.some(n => /JAX/.test(n.title)), "JAX is confirmed on UK plans only");
});

test("the Your apps page: a landing, the four questions, the stack and how it's built, on the site and each edition", () => {
  /** The owner's pick 1: "its own page". Built like the other pages, with its stubs, one h1 and links that land. */
  const src = read("index.html");
  const pages = [["", appsFrom(src)]];
  for (const [ek, ed] of Object.entries(EDITIONS.editions)) pages.push([ek, appsFrom(applyEdition(src, ek, ed), { key: ek, name: ed.name, place: ed.place })]);
  for (const [ek, h] of pages) {
    assert.ok(fs.existsSync(new URL(`../${ek ? `${ek}/` : ""}${APPS_PATH}/index.html`, import.meta.url)), `${ek} stub`);
    assert.equal([...h.matchAll(/<h1[ >]/g)].length, 1, `${ek}: one h1`);
    assert.match(h, /<html lang="en"[^>]* data-page="your-apps">/);
    assert.ok(h.includes(`<title>Your apps | HI AI${ek ? ` ${EDITIONS.editions[ek].name}` : ""}</title>`), `${ek}: title`);
    for (const [id] of APPS_SECTIONS) assert.ok(h.includes(` id="${id}"`), `${ek}: #${id}`);
    for (const id of ["yaRole-other", "yaPlace-other", "yaOut", "yaOffer", "yaSaid"]) assert.ok(h.includes(` id="${id}"`), `${ek}: #${id}`);
    assert.doesNotMatch(h, /<select/, `${ek}: buttons, not dropdowns (the owner: "the drop down is confusing")`);
    for (const [, id] of h.matchAll(/<a [^>]*?href="#([\w-]+)"/g)) assert.ok(h.includes(` id="${id}"`), `${ek}: #${id} isn't on the page`);
    const ids = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], `${ek}: repeated ids`);
    assert.ok(h.includes(`href="${appsHref(ek)}"`) || h.includes(`href="/${ek ? `${ek}/` : ""}${APPS_PATH}/"`), `${ek}: the footer's editions point here`);
  }
  const mallorca = pages.find(([ek]) => ek === "mallorca")?.[1];
  if (mallorca) assert.match(mallorca, /id="yaPlace-pm" value="pm" checked>/, "the edition's place is picked to start with");
  assert.equal([...appsSections().matchAll(/name="yaApp"/g)].length, APP_KEYS.length, "every app can be picked");
  assert.equal([...appsSections().matchAll(/name="yaPay"/g)].length, APP_KEYS.filter(k => !S.apps[k].payOnly).length, "I pay for it, on each app with a free plan");
  assert.match(appsSections(), /Not tried it yet[\s\S]*Dabbled a bit[\s\S]*Use it most weeks/, "the plain answers, as in the plan");
  assert.doesNotMatch(appsSections() + appsLanding(""), /\b(Novice|Beginner)\b/, "the plain answers only (the owner's pick 3)");
});

test("the answers are never sent, logged or kept, and nothing breaks the strict CSP", () => {
  /** "Never log or store visitors' answers", "No cookies or tracking", "Keep the strict CSP". There's no form to
      submit, so the answers can't end up in an address either. */
  for (const f of ["src/yourapps.js", "src/plan/stack.js"]) {
    assert.doesNotMatch(read(f), /fetch\(|sendBeacon|XMLHttpRequest|localStorage|sessionStorage|document\.cookie|console\./, f);
  }
  const [, s] = stackFor({ role: "designer", place: "es", budget: "20", experience: "dabbled", apps: [{ key: "adobe" }, { key: "figma", paid: false }] });
  const html = appsSections() + appsLanding("") + stackHtml(s) + offerHtml("nov", { showUnset: true }) + planCardHtml(planNote({ role: "designer", place: "es", tools: ["adobe"], budget: "20", experience: "dabbled" }), "/your-apps/");
  assert.doesNotMatch(html, /<form|<script| style=| on[a-z]+=/i);
  for (const [, attrs] of html.matchAll(/<a ([^>]*target="_blank"[^>]*)>/g)) assert.match(attrs, /rel="noopener noreferrer"/);
});

test("the set-up offer waits for its price on a live build, and sits apart from the stack", () => {
  /** Prices and session lengths are the owner's to set (€[set] until then). A live page never shows a blank price,
      and the stack is the same whether someone books or not. */
  assert.equal(S.offer.price, null);
  assert.equal(offerHtml("new"), "");
  const o = offerHtml("pro", { showUnset: true });
  assert.match(o, /€\[set\]/);
  assert.match(o, /Workflows and agents/);
  assert.match(o, /same whether you book or not/);
  assert.match(read("vite.config.js"), /__SHOW_UNSET__: JSON\.stringify\(!production\)/);
  const [, s] = stackFor({ role: "admin", place: "uk", budget: "20", experience: "never", apps: [{ key: "google", paid: true }] });
  assert.doesNotMatch(stackHtml(s), /yaoffer|Set it up with us/);
});

test("every plan ends with a Your apps card, built from the apps they pay for", () => {
  /** The owner's pick 1: "a 'Your apps' card in every plan". The plan asks which tools they pay for; Adobe, Microsoft
      365, Google and Canva map to apps, and "Xero or QuickBooks" or "an AI assistant" send them to the page to say which. */
  const r = fromPlan({ role: "designer", place: "es", tools: ["adobe", "google", "accounting"], budget: "20", experience: "dabbled" });
  assert.deepEqual(r.answers.apps, [{ key: "adobe", paid: true }, { key: "google", paid: true }]);
  const note = planNote({ role: "designer", place: "es", tools: ["adobe", "google", "accounting"], budget: "20", experience: "dabbled" });
  assert.ok(note.names.some(n => n.name === "Generative Fill"));
  assert.equal(note.unsure, true);
  const card = planCardHtml(note, appsHref("mallorca"));
  assert.match(card, /<h2 class="ph">Your apps<\/h2>/);
  assert.match(card, /href="\/mallorca\/your-apps\/"/);
  assert.match(planCardHtml(planNote({ role: "dev", place: "uk", tools: [], budget: "0", experience: "never" }), "/your-apps/"), /Tell us which apps you use/);
  // The plan from the answers alone, on the plan page, ends with it (src/planpage.js rulesHtml).
  const page = read("src/planpage.js");
  assert.match(page, /apps: planCardHtml\(note, links\.apps \?\? "#"\)/);
  assert.match(page, /h \+= apps;\n {2}return \{ html: h, text: planText\(p\) \};/);
});
