// Your apps (11 Dec 2026): a stack built around someone's work, where they work, the apps they use (and whether they
// pay for each), what they'd spend and how far they've got with AI. Rules only, nothing written by AI (the owner's pick
// 10). The order is always the same: the AI already in their apps first, then what's free to add, then one paid step
// at most, within their budget. Every feature and price comes from src/data/stack.json or src/data/tools.json, each
// with its maker's page, the day it was checked and one Keep in mind; a feature whose source rules out their plan or
// country never shows as theirs. Pure (answers in, a stack out), so the page, the plan's card and the tests share it.
// Nothing here sends, logs or keeps the answers.
import S from "../data/stack.json" with { type: "json" };
import TOOLS from "../data/tools.json" with { type: "json" };
import ROLES from "../data/roles.json" with { type: "json" };
import LOCAL from "../data/local.json" with { type: "json" };
import OPTIONS from "../data/options.json" with { type: "json" };

export const STACK = S;
export const LEVELS = ["new", "nov", "pro"];
export const APP_KEYS = Object.keys(S.apps);
const TOOL = Object.fromEntries(TOOLS.tools.map(t => [t.slug, t]));
const rank = l => LEVELS.indexOf(l);
const PLACES = LOCAL.places;
// How many of each a level sees: someone new gets a short list, someone using AI weekly a longer one.
const MAX_FEATURES = { new: 2, nov: 4, pro: 5 };
const MAX_FREE = { new: 2, nov: 2, pro: 2 };
// The currency a "nothing new" cost is said in. Prices themselves stay as each maker's page showed them.
const CURRENCY = { uk: "£", us: "$" };

/* Check answers from the page or the plan. raw: { role, place, apps: [{ key, paid }], budget, experience }. An app
   with no free plan (stack.json "payOnly") counts as paid whatever the tick says. Returns { ok, answers } or
   { ok: false, why }. */
export function checkStackAnswers(raw) {
  const why = [];
  const r = raw && typeof raw === "object" ? raw : {};
  if (!Object.hasOwn(ROLES, r.role)) why.push("role");
  if (!Object.hasOwn(PLACES, r.place)) why.push("place");
  if (!Object.hasOwn(S.budgets, r.budget)) why.push("budget");
  if (!Object.hasOwn(S.levels, r.experience)) why.push("experience");
  const apps = [];
  if (!Array.isArray(r.apps)) why.push("apps");
  else for (const x of r.apps) {
    if (!x || !Object.hasOwn(S.apps, x.key) || apps.some(y => y.key === x.key)) { why.push("apps"); break; }
    apps.push({ key: x.key, paid: !!S.apps[x.key].payOnly || x.paid === true });
  }
  if (why.length) return { ok: false, why };
  return { ok: true, answers: { role: r.role, place: r.place, apps, budget: r.budget, experience: r.experience } };
}

/* A tool's price page as a source: its link, and the day tools.json was checked. */
const toolSrc = t => ({ src: [{ name: `${t.by}’s price page`, url: t.price.url }], date: TOOLS.checked, shown: t.price.shown });

/* A feature inside an app, as a tile. */
function featureItem(key, f, role) {
  const from = f.src ? { src: f.src, date: f.date } : toolSrc(TOOL[f.tool]);
  return {
    key, kind: "feature", name: f.name, short: f.short, tag: `In ${f.in}`, status: f.status ?? null, app: f.app,
    use: f.use[role] ?? f.use.default, who: f.who, whoLabel: "Who gets it", keep: f.keep, ...from,
  };
}

/* An AI app they already use (an assistant, or Dext), as a tile: free or paid, with that plan's price. */
function aiAppItem(key, paid, role) {
  const app = S.apps[key], t = TOOL[app.tool];
  return {
    key, kind: "app", name: t.name, short: t.name, tag: paid ? "You pay for it" : "You use it, free", status: null, app: key,
    use: app.use ?? S.assistantUse[role] ?? S.assistantUse.default, who: paid ? t.price.paid : t.price.free, whoLabel: "Price",
    keep: t.watchFor[0], ...toolSrc(t),
  };
}

/* Something free to add, from tools.json or stack.json "extras". */
function freeItem(c, role, assistant = "") {
  const fill = s => s?.replace("{assistant}", assistant);
  if (c.extra) {
    const x = S.extras[c.extra];
    return { key: c.key, kind: "free", name: c.name, short: c.name, use: fill(c.use), who: x.who, whoLabel: "Price", keep: x.keep, src: x.src, date: x.date, first: fill(c.first), check: c.check ?? null };
  }
  const t = TOOL[c.tool];
  return { key: c.key, kind: "free", name: c.name, short: t.name, use: c.uses?.[role] ?? c.use, who: t.price.free, whoLabel: "Price", keep: t.watchFor[0], ...toolSrc(t), first: c.first, check: c.check ?? null };
}

/* A free assistant for someone who doesn't use one yet: the one that comes with an account they have, or any of three. */
function freeAssistant(uses) {
  const own = Object.entries(S.assistantFree).find(([app]) => uses(app))?.[1];
  if (own) {
    const t = TOOL[own];
    return { key: own, kind: "free", name: `${t.name}, free`, short: t.name, use: "First drafts and first reads, with names and private details taken out.", who: t.price.free, whoLabel: "Price", keep: t.watchFor[0], ...toolSrc(t), first: `Sign in to ${t.name} and give it one task you do every week. Check what it gives you.` };
  }
  const a = S.anyAssistant, ts = a.tools.map(k => TOOL[k]);
  return { key: "assistant", kind: "free", name: a.name, short: "Free assistant", use: "First drafts and first reads, with names and private details taken out.", who: a.who, whoLabel: "Price", keep: a.keep, src: ts.map(t => ({ name: `${t.name} prices`, url: t.price.url })), date: TOOLS.checked, first: a.first };
}

/* The one paid step, as a tile. */
function paidItem(c) {
  const t = TOOL[c.tool];
  return { key: c.key, kind: "paid", name: c.name, short: c.name, use: c.only, who: c.price, whoLabel: "Price", keep: t.watchFor[0], ...toolSrc(t), cost: c.cost };
}

const list = names => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
const lower = s => s.charAt(0).toLowerCase() + s.slice(1);

/* The stack for checked answers (checkStackAnswers). Everything the page shows, in order. */
export function buildStack(a) {
  const level = S.levels[a.experience];
  const cap = S.budgets[a.budget].cap;
  const paidFor = new Map(a.apps.map(x => [x.key, x.paid]));
  const uses = k => paidFor.has(k);
  const pays = k => paidFor.get(k) === true;
  const roleName = ROLES[a.role].label;

  // 1. The AI already in their apps, and what we couldn't confirm for them.
  const already = [], nc = [], out = [], locked = [];
  const shown = new Set();
  // Someone new or trying sees the simplest first; someone using AI weekly sees what's newest to them first.
  const dir = level === "pro" ? -1 : 1;
  const features = Object.entries(S.features).filter(([, f]) => uses(f.app) && rank(level) >= rank(f.level))
    .sort(([, x], [, y]) => dir * (rank(x.level) - rank(y.level)));
  for (const [key, f] of features) {
    if (f.places && !f.places.includes(a.place)) {
      const from = f.src ? { src: f.src, date: f.date } : toolSrc(TOOL[f.tool]);
      if (f.onlyThere) out.push({ name: f.name, text: f.elsewhere, ...from, us: true });
      else nc.push({ title: `${f.name} in ${f.in}`, text: f.elsewhere, url: from.src[0].url });
      continue;
    }
    if (f.plan === "paid" && !pays(f.app)) {
      if (f.freeNc) nc.push(f.freeNc);
      else locked.push(f.app);
      continue;
    }
    if (already.filter(x => x.kind === "feature").length >= MAX_FEATURES[level]) continue;
    already.push(featureItem(key, f, a.role));
    shown.add(key);
  }
  for (const { key, paid } of a.apps) if (S.apps[key].isAI) already.push(aiAppItem(key, paid, a.role));
  const assistantsUsed = a.apps.filter(x => S.apps[x.key].assistant);
  const paidAssistant = assistantsUsed.some(x => x.paid);
  const hasAssistant = assistantsUsed.length > 0 || shown.has("copilotChat");

  // 2. Free to add: a free assistant if they have none, then what's free and made for their work.
  const free = [];
  const room = level === "new" ? Math.min(MAX_FREE.new, Math.max(0, 3 - already.length)) : MAX_FREE[level];
  if (!hasAssistant) free.push(freeAssistant(uses));
  const mcpAssistant = assistantsUsed.find(x => ["chatgpt", "claude"].includes(x.key));
  for (const c of S.free) {
    if (free.length >= room) break;
    if (c.roles && !c.roles.includes(a.role)) continue;
    if (c.unless?.some(uses) || uses(c.key)) continue;
    if (c.level && rank(level) < rank(c.level)) continue;
    if (c.assistants && !(mcpAssistant && c.assistants.includes(mcpAssistant.key))) continue;
    free.push(freeItem(c, a.role, mcpAssistant ? S.apps[mcpAssistant.key].name : ""));
  }
  free.splice(room);
  const freeKeys = new Set(free.map(x => x.key));
  const appNames = [...new Set(already.filter(x => x.kind === "feature").map(x => S.apps[x.app].short))];
  const freeNone = appNames.length ? `Nothing new. ${list(appNames)} already ${appNames.length > 1 ? "have" : "has"} AI in ${appNames.length > 1 ? "them" : "it"}.` : "Nothing new for now.";

  // 3. One paid step at most: never for someone new, never over budget, never a second paid assistant.
  let paid = null, paidNone;
  if (level === "new") paidNone = "Nothing yet. Give it four weeks on real work first.";
  else if (cap === 0) paidNone = "Nothing. You said nothing extra, and what you have covers it.";
  else {
    const fits = S.paid.filter(c => c.monthly <= cap && !(c.assistant && paidAssistant)
      && ((c.upgrade && uses(c.upgrade) && !pays(c.upgrade)) || (c.alsoUpgrade && uses(c.alsoUpgrade) && !pays(c.alsoUpgrade)) || (c.after && freeKeys.has(c.after))));
    const pick = fits.find(c => c.roles.includes(a.role)) ?? fits[0];
    if (pick) paid = paidItem(pick);
    else paidNone = level === "pro" && paidAssistant
      ? "Nothing new. Spend on time to build shared templates and checks, not on another app."
      : "Nothing new. What you have covers it.";
  }

  // 4. Leave out for now: US-only first (the owner's pick 7), then what would repeat what they have.
  if (uses("quickbooks") && uses("claude") && a.place !== "us") {
    const x = S.extras.qbClaude;
    out.push({ name: x.name, text: "For Claude users in the US so far.", src: x.src, date: x.date, us: true });
  }
  if (rank(level) >= rank("nov") && paidAssistant) out.push({ name: "A second paid assistant", text: "One paid assistant is plenty for the same jobs." });
  if (level === "new" && !paidAssistant) out.push({ name: "Paid assistant plans", text: "Not until you’ve used a free one on real work for a month." });
  const imageApps = [uses("adobe") && "Photoshop", uses("figma") && "Figma"].filter(Boolean);
  if (S.out.midjourney.roles.includes(a.role) && imageApps.length) {
    const t = TOOL.midjourney;
    out.push({ name: t.name, text: `${list(imageApps)} already ${imageApps.length > 1 ? "make and change" : "makes and changes"} images, in the plans you have.`, price: t.price.short, ...toolSrc(t) });
  }
  for (const app of new Set(locked)) {
    const c = S.paid.find(p => p.upgrade === app && p.out);
    if (c && c.key !== paid?.key) out.push({ name: c.name, text: c.out, price: c.price, ...toolSrc(TOOL[c.tool]) });
  }
  if (rank(level) >= rank("nov") && uses("figma") && !pays("figma") && a.role === "designer" && paid?.key !== "figmaPro") {
    const c = S.paid.find(p => p.key === "figmaPro");
    if (!out.some(o => o.name === c.name)) out.push({ name: c.name, text: c.out, price: c.price, ...toolSrc(TOOL.figma) });
  }
  for (const [k, o] of Object.entries(S.out)) {
    if (k === "midjourney" || !o.text || uses(k) || !o.roles.includes(a.role) || (o.levels && !o.levels.includes(level))) continue;
    const t = TOOL[o.tool];
    out.push({ name: t.name, text: o.text, price: t.price.short, ...toolSrc(t) });
  }
  out.splice(3);

  // 5. How they fit together: nothing at first, then the connections their own apps offer.
  const links = [];
  if (level === "new") links.push({ text: "Nothing to connect yet. Copy in, copy out." });
  else {
    for (const k of shown) if (S.features[k].link) links.push({ text: S.features[k].link, src: S.features[k].src, date: S.features[k].date });
    if (uses("figma") && uses("chatgpt")) links.push({ text: "Figma opens a live canvas inside ChatGPT. Try it on a test file before a client file.", ...extra("figmaChat") });
    if (uses("xero") && (uses("gemini") || uses("google"))) {
      links.push({ text: `Xero inside Gemini: answers from live books, and changes wait for your OK.${shown.has("jax") ? " Try JAX first, and connect this only if you’d rather ask in Gemini." : ""}`, ...extra("xeroGemini") });
    }
    if (uses("quickbooks") && uses("claude") && a.place === "us") links.push({ text: "QuickBooks inside Claude: ask about your books where you already work.", ...extra("qbClaude") });
    if (freeKeys.has("zapier")) links.push({ text: `${S.apps[mcpAssistant.key].name} to Zapier, through MCP: it builds and runs Zaps across your apps.`, ...extra("zapier") });
    if (!links.length) links.push({ text: "Nothing to connect yet. Use each app on its own for a few weeks first." });
  }
  links.splice(3);

  // 6. Set up first: three steps, from what's in the stack.
  const setup = [];
  if (level === "pro") setup.push("Write your checks down once: what goes in, who signs off, and what you keep a note of.");
  for (const x of already) if (x.kind === "feature" && S.features[x.key].first) setup.push(S.features[x.key].first);
  for (const x of free) if (x.first) setup.push(x.first);
  setup.push({
    new: "Pick one task you do every week, and try it there first.",
    nov: "Save one prompt that works as a template, and reuse it next week.",
    pro: "Pick one job that takes several steps, and check every step the first time it runs.",
  }[level]);
  const firstThree = [...new Set(setup)].slice(0, 3);

  // 7. Checkpoints, for people using AI most weeks.
  let checks = [];
  if (level === "pro") {
    for (const x of already) if (x.kind === "feature" && S.features[x.key].check) checks.push(S.features[x.key].check);
    for (const x of free) if (x.check) checks.push(x.check);
    checks.push("Check everything that goes out under your name.");
    checks = [...new Set(checks)].slice(0, 4);
  }

  // 8. New words: two for someone new or trying, one or two for someone using it weekly.
  const words = [];
  if (level === "new") {
    words.push("assistant");
    if (shown.has("psFill")) words.push("credits");
    else if (a.role === "finance") words.push("anonymise");
    else if (freeKeys.has("deepl")) words.push("translation");
  } else if (level === "nov") words.push("template", "connection");
  else {
    if (["figmaAgent", "figmaJam", "wsAgent", "framerAgent"].some(k => shown.has(k))) words.push("agent");
    if (freeKeys.has("zapier")) words.push("mcp");
    if (!words.length) words.push("agent");
  }

  // 9. What it costs on top of what they pay now.
  const sym = CURRENCY[a.place] ?? "€";
  const cost = { now: `${sym}0`, line: paid ? `new now · ${paid.cost}, with the paid step` : "new a month" };

  const exp = OPTIONS.experience[a.experience];
  const appsSaid = a.apps.map(x => `${S.apps[x.key].short}${S.apps[x.key].payOnly ? "" : x.paid ? " (paid)" : " (free)"}`);
  return {
    role: a.role, roleName, level, experience: exp, place: a.place, placeName: PLACES[a.place],
    told: `${roleName}, ${PLACES[a.place]}. ${appsSaid.length ? `${list(appsSaid)}.` : "No apps picked yet."} ${exp}. ${S.budgets[a.budget].label}.`,
    open: S.open[level],
    stays: ROLES[a.role].craft,
    already, nc,
    alreadyNone: a.apps.length ? "Nothing we could confirm in the apps you picked. Start with what’s free below." : "Pick the apps you use, and we’ll check what AI is already in them.",
    free, freeNone,
    paid, paidNone,
    links, setup: firstThree, out, checks,
    words: words.slice(0, 2).map(k => S.words[k]),
    cost,
    moment: S.moments[a.role] ?? S.moments.other,
    offer: S.offer.levels[level],
  };
}

/* stack.json "extras" as a source. */
function extra(k) {
  const x = S.extras[k];
  return { src: x.src, date: x.date, keep: x.keep };
}

/* The plan's answers (src/plan/engine.js) as stack answers, for the "Your apps" card at the end of every plan. The
   question sheet asks which tools someone already pays for: Adobe, Microsoft 365, Google and Canva map to apps here;
   "accounting software" and "an AI assistant" don't say which, so the card asks on the page instead. */
export function fromPlan(p) {
  const map = { adobe: "adobe", m365: "m365", google: "google", canva: "canva" };
  const apps = (p.tools ?? []).filter(k => map[k]).map(k => ({ key: map[k], paid: true }));
  const place = Object.hasOwn(PLACES, p.place) ? p.place : "other";
  return checkStackAnswers({ role: p.role, place, apps, budget: p.budget, experience: p.experience });
}

/* The few lines the plan's card and the copied plan say: the AI already in the apps they pay for. */
export function planNote(p) {
  const r = fromPlan(p);
  if (!r.ok) return { names: [], text: "" };
  const s = buildStack(r.answers);
  const items = s.already.filter(x => x.kind === "feature");
  const unsure = (p.tools ?? []).some(k => k === "accounting" || k === "assistant");
  return { names: items.map(x => ({ name: x.short, tag: x.tag, status: x.status })), unsure, text: items.length ? `Already in your apps: ${list(items.map(x => `${x.short} (${lower(x.tag)})`))}.` : "" };
}
