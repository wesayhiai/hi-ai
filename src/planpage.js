// The plan page (/plan/ and /mallorca/plan/, 11 Dec 2026), in place of the answers sheet, the plan under the home
// page's card and the "Write it in" dropdown. The owner: "THE GET A FREE PLAN IS PRETTY GENERIC, especially if you use
// ai alot. it needs a specific plan page too the drop down is confusing. I think there should maybe be some ai
// assistant for the plan page for more unique answers".
//
// Four questions, every one buttons: your work (the same words as the pills), how much you use AI now, the apps you
// use (and which you pay for, as on Your apps) and what you want to get done first. Where you work shows as a line you
// can change; the plan comes back in the language you write in. "Make my plan" shows the plan from the answers alone
// at once (E's jobs and prompts, src/plan/engine.js), then the assistant (src/plan/assist.js, POST /api/assist) asks
// one or two follow-ups and writes a plan in its place. The conversation lives in this page's memory only.
//
// Everything above mountPlanPage is pure (data in, HTML text out), so the build (scripts/pages.mjs planFrom) and the
// tests share it. The assistant's words are only ever set with textContent (renderWritten).
import { VOICE } from "./voice.js";
import ROLES from "./data/roles.json" with { type: "json" };
import OPTIONS from "./data/options.json" with { type: "json" };
import LOCAL from "./data/local.json" with { type: "json" };
import { WORK } from "./work.js";
import { STACK as S, planNote } from "./plan/stack.js";
import { DEFAULTS, checkAnswers, buildPlan, planText, localHelp, localPicks } from "./plan/engine.js";
import { guessFromText } from "./plan/situation.js";
import { MAX_GOAL, MAX_ANSWER, MAX_CHANGES, QUESTIONS, WORDS, checkAssistRequest, grounding } from "./plan/assist.js";
import { tile, planCardHtml } from "./yourapps.js";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const NEW_TAB = '<span class="vh">, opens in a new tab</span>';
const ext = (url, inner) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${inner}${NEW_TAB}</a>`;
const PLACES = LOCAL.places;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dayLabel = iso => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

/* The page's address on the site or an edition: /plan/ or /mallorca/plan/. Its first section's id is the page's own
   name, so a link to #plan from anywhere on the site comes here (src/pages.js). */
export const PLAN_PATH = "plan";
export function planHref(ed = "") {
  return `/${ed ? `${ed}/` : ""}${PLAN_PATH}/`;
}
// The carried sentence from the home page's card, for this visit only (sessionStorage, never the address).
export const CARRY_KEY = "hiaiPlanText";
// The page's parts, for the landing's links and the tests.
export const PLAN_SECTIONS = [["plan", "Your answers"], ["pl-out", "Your plan"], ["pl-how", "How we make it"]];

// How much they use AI, in plain answers (the levels new, nov and pro stay internal words).
export const EXPERIENCE = {
  never: ["Not yet, or once or twice", "We’ll start with one thing."],
  dabbled: ["Now and then, for a few things", "We’ll make it part of how you work."],
  weekly: ["Most weeks, in my work", "We’ll go further: connections, agents, workflows."],
};
const AUDIENCE = { person: "Working, in a job or freelance", early: "Starting out or a student", owner: "Running a business or a team" };

/* The landing: the heading, what the page does and links to its parts. mark: the split circle. */
export function planLanding(mark) {
  return `<div class="wrap wide">\n<section class="land" aria-labelledby="pageH">\n  <div class="landt">\n`
    + `    <p class="dk">Your free plan</p>\n    <h1 id="pageH">A plan for your week, <mark>built on what you already do well.</mark></h1>\n`
    + `    <p class="lede">Four quick answers. Then our assistant asks a question or two and writes a plan around your work and the apps you already have.</p>\n`
    + `    <nav class="landl" aria-label="On this page">${PLAN_SECTIONS.filter(([id]) => id !== "pl-out").map(([id, t]) => `<a href="#${id}" data-go="${id}">${t}</a>`).join("")}</nav>\n`
    + `  </div>\n  ${mark}\n</section>\n</div>\n`;
}

/* One radio or checkbox chip. inner: its words, as HTML. */
const chip = (name, type, value, inner, checked = false) =>
  `<label><input type="${type}" name="${name}" id="${name}-${esc(value)}" value="${esc(value)}"${checked ? " checked" : ""}><span>${inner}</span></label>`;

/* The questions, the plan under them (filled by the page script) and how we make it. place: the edition's place, to
   start with. */
export function planSections({ place = "" } = {}) {
  const head = (h, dek, id = "") => `  <div class="sechead"><h2${id ? ` id="${id}"` : ""}>${h}</h2><p class="dek"${id ? ` id="${id}Dek"` : ""}>${dek}</p></div>\n`;
  const works = [...Object.entries(WORK).map(([k, w]) => [k, w.chip]), ["other", "Something else"]];
  const where = Object.hasOwn(PLACES, place) ? place : "";
  const apps = S.groups.map(g => `<div class="yagrp"><p class="yagn">${esc(g.name)}</p><ul class="yaapps">${g.apps.map(k => {
    const app = S.apps[k];
    const pay = app.payOnly ? `<span class="yapay yaonly">Paid plans only</span>`
      : `<label class="yapay"><input type="checkbox" name="plPay" id="pl-pay-${k}" value="${k}" disabled><span>I pay for it<span class="vh">: ${esc(app.name)}</span></span></label>`;
    return `<li class="yaapp"><label class="yaon"><input type="checkbox" name="plApp" id="pl-app-${k}" value="${k}"><span>${esc(app.name)}</span></label>${pay}</li>`;
  }).join("")}</ul></div>`).join("\n");
  const how = [
    ["Your answers first", "The plan starts from your work, the apps you use and how much you use AI. The first version builds here on your device, straight away."],
    ["An assistant asks, then writes", "Our assistant (Claude, by Anthropic) asks one or two questions, then writes the plan in the language you write in. We don’t keep your answers or what you type."],
    ["Facts from our checked lists", "Every app, feature and price comes from our lists, with the maker’s own page and the day we checked it. If we haven’t checked an app you use, the plan says so."],
    ["Nothing sponsored", "No app maker pays to be in a plan, and there are no affiliate links."],
  ];
  return [
    `<section class="wsec plpage" id="plan">\n${head("Four quick answers", "Tap what fits. Nothing leaves your device until you ask for your plan.")}`
      + `<form class="plform card" id="plForm" novalidate>\n`
      + `  <fieldset class="q"><legend><span class="n">1</span>What’s your work?</legend><div class="chips plwork">${works.map(([k, t]) => chip("plWork", "radio", k, esc(t))).join("")}</div>`
      + `<p class="plfrom" id="plFrom" role="status">Pick the closest. It sets the ideas under question 4.</p>`
      + `<fieldset class="plsub"><legend>And you’re</legend><div class="chips">${Object.entries(AUDIENCE).map(([k, t]) => chip("plAud", "radio", k, esc(t), k === "person")).join("")}</div></fieldset>`
      + `<fieldset class="plsub" id="plTeam" hidden><legend>Your team</legend><div class="chips">${Object.entries(OPTIONS.teamSize).map(([k, t]) => chip("plTeam", "radio", k, esc(t), k === "1-5")).join("")}</div></fieldset></fieldset>\n`
      + `  <fieldset class="q"><legend><span class="n">2</span>How much do you use AI now?</legend><div class="chips plexp">${Object.entries(EXPERIENCE).map(([k, [t, sub]]) => chip("plExp", "radio", k, `<b>${esc(t)}</b><small>${esc(sub)}</small>`)).join("")}</div></fieldset>\n`
      + `  <fieldset class="q"><legend><span class="n">3</span>Which apps do you use? <span class="hint">pick any, and mark the ones you pay for, even if work pays</span></legend>\n${apps}\n`
      + `<fieldset class="plsub"><legend>What you’d spend on top, each month</legend><div class="chips">${Object.entries(S.budgets).map(([k, t]) => chip("plBudget", "radio", k, esc(t.label), k === "0")).join("")}</div></fieldset></fieldset>\n`
      + `  <div class="q"><label class="lab" for="plGoal"><span class="n">4</span>What do you want to get done first?</label>`
      + `<textarea id="plGoal" rows="3" maxlength="${MAX_GOAL}" placeholder="Turn my call notes into proposal drafts, so I’m not writing scopes at ten at night." autocomplete="off" aria-describedby="plNote"></textarea>`
      + `<div class="plideas" role="group" aria-labelledby="plIdeasL"><span class="plil" id="plIdeasL">Ideas for your work</span><span class="plir" id="plIdeas"><span class="plnone">Pick your work for ideas.</span></span></div></div>\n`
      + `  <p class="plwhere"><span id="plWhere">${where ? `Working in ${esc(PLACES[where])}` : "Where you work: not set yet"}</span> <button class="linkish" type="button" id="plPlaceGo" aria-expanded="false" aria-controls="plPlaces">Change</button></p>`
      + `<fieldset class="plsub" id="plPlaces" hidden><legend>Where you work</legend><div class="chips">${Object.entries(PLACES).map(([k, t]) => chip("plPlace", "radio", k, esc(t), k === (where || "other"))).join("")}</div></fieldset>\n`
      + `  <div class="go"><button class="btn blue" type="submit" id="plMake">Make my plan</button><span class="ok" id="plSaid" role="status"></span></div>\n`
      + `  <p class="asknote" id="plNote">Leave out names and private details. We don’t keep what you type. <a href="/how-it-works/#your-words">How this works</a></p>\n`
      + `</form>\n</section>`,
    `<section class="wsec plpage" id="pl-out" hidden>\n${head("Your plan", "Built from your answers.", "plOutH")}`
      + `<div class="plchat card" id="plChat" hidden><p class="plhi"><span class="plav" aria-hidden="true">hi</span><span id="plChatNote"></span></p>`
      + `<ol class="plturns" id="plTurns"></ol>`
      + `<div class="plq" id="plQ" hidden><div class="plchoices" id="plChoices" role="group" aria-label="Tap an answer"></div>`
      + `<form class="plans" id="plAnsForm" novalidate><label class="vh" for="plAns">Or type your own answer</label><input type="text" id="plAns" maxlength="${MAX_ANSWER}" autocomplete="off" placeholder="Or type your own answer"><button class="btn sm" type="submit">Send</button></form></div>`
      + `<p class="askstatus" id="plChatSaid" role="status"></p></div>\n`
      + `<div class="plout" id="plOut" aria-live="polite"></div>\n`
      + `<div class="plchange card" id="plChange" hidden><form id="plChangeForm" novalidate><label for="plChangeText">Want it changed? Say how.</label>`
      + `<div class="plcrow"><input type="text" id="plChangeText" maxlength="${MAX_ANSWER}" autocomplete="off" placeholder="Shorter, in Spanish, I don’t use Notion"><button class="btn sm" type="submit">Change it</button></div></form>`
      + `<p class="plsmall" id="plChangeSaid" role="status"></p></div>\n`
      + `<details class="plrules" id="plRulesWrap" hidden><summary>The plan from your answers alone</summary><div id="plRules"></div></details>\n</section>`,
    `<section class="wsec plpage" id="pl-how">\n${head("How we make it", "The same rules for everyone, whatever your work.")}<div class="grid2">\n`
      + how.map(([t, x]) => `  <div class="tile"><h3>${t}</h3><p>${x}</p></div>`).join("\n") + "\n</div>\n</section>",
  ].join("\n\n");
}

/* ---------- answers ---------- */

// The engine's "tools they already pay for", from the apps they pay for. The engine's list is shorter than ours.
const TOOL_OF = { adobe: "adobe", m365: "m365", google: "google", canva: "canva", xero: "accounting", quickbooks: "accounting", chatgpt: "assistant", claude: "assistant", gemini: "assistant", copilot: "assistant" };
// A few more ways people name our apps in a sentence.
const APP_WORDS = { google: ["gmail", "google workspace", "google docs", "google drive"], m365: ["microsoft 365", "office 365", "outlook", "excel", "teams"], adobe: ["adobe", "photoshop", "illustrator", "indesign", "creative cloud"] };
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/* The apps of ours a sentence names, as keys of stack.json "apps", in our order. */
export function appsIn(text) {
  const t = ` ${String(text).toLowerCase()} `;
  return Object.entries(S.apps).filter(([k, a]) => [a.short, k, ...(APP_WORDS[k] ?? [])]
    .some(w => new RegExp(`(^|[^\\p{L}\\p{N}])${reEsc(w.toLowerCase())}(?=$|[^\\p{L}\\p{N}])`, "u").test(t))).map(([k]) => k);
}

/* What the sentence from the home page's card says, as picks on this page: work, where they are, how much they use
   AI and the apps it names (used, not marked paid: a sentence rarely says). Read with the word list here in the
   browser, so it never leaves the device for this. */
export function picksFrom(text) {
  const g = guessFromText(text);
  return { role: g.role && g.role !== "other" ? g.role : "", audience: g.audience ?? "", experience: g.experience ?? "", apps: appsIn(text), place: g.place ?? "" };
}

/* The plan engine's answers for the plan from the answers alone. sinks: the time sinks to put first (the tapped job's,
   then those the goal names). */
export function engineAnswers(x) {
  const tools = [...new Set(x.apps.filter(a => a.paid || S.apps[a.key].payOnly).map(a => TOOL_OF[a.key]).filter(Boolean))];
  const g = guessFromText(x.goal || "");
  const sinks = [...new Set([...(x.sinks ?? []), ...g.timeSinks])].slice(0, 4);
  const r = checkAnswers({
    ...DEFAULTS, audience: x.audience, role: x.role, place: x.place, tools, budget: x.budget, experience: x.experience,
    timeSinks: sinks, worries: g.worries, teamSize: x.teamSize || DEFAULTS.teamSize, language: "en",
  });
  return r.ok ? r.answers : null;
}

/* ---------- the plan from the answers alone ---------- */

/* A task's links as one short row: "Free to try: ChatGPT · Claude · Gemini". */
function linkRow(label, links) {
  if (!links?.length) return "";
  const lab = label === "Official page" && links.length > 1 ? "Official pages" : label;
  return `<span class="tlinks"><span>${lab}:</span> ${links.map(l => ext(l.url, esc(l.name))).join(`<span aria-hidden="true"> · </span>`)}</span>`;
}

/* The plan from the answers alone (E's plan: four jobs with a prompt each, guardrails, four weeks, help near you), as
   it showed under the home page's card. a: engineAnswers(); img: the work's picture, as HTML; local: the attributes of
   the link to all local help; apps: the Your apps card, as HTML; pre: a prefix for its ids. */
export function rulesHtml(a, { img = "", local = 'href="#local"', apps = "", pre = "pr" } = {}) {
  const p = buildPlan(a);
  let h = `<div class="sum${img ? " withimg" : ""}"><div><span class="tag on-ink">From your answers</span><h2>Hi, ${esc(p.roleName)}. Your know-how leads.</h2>`
    + `<p>${p.experience === "never" ? "Starting from zero is fine. " : ""}Four jobs for ${p.who}, each split into what your know-how brings and where <mark>AI can take it further</mark>. ${p.haveCount} of them can start with something you already pay for.</p>`
    + `<div class="row"><span>${esc(p.spend)}</span><span>Start with 20 minutes a day</span></div></div>`
    + (img ? `<div class="media r1x1">${img}</div>` : "") + "</div>";
  h += `<h2 class="ph">Your jobs, taken further with AI</h2>`;
  p.tasks.forEach((t, i) => {
    h += `<article class="task"><header><h3>${i + 1}. ${esc(t.title)}</h3><span class="cost${t.own ? " have" : ""}">${t.own ? "Likely in your plan" : "Free tier"}</span></header>`
      + `<div class="split"><div class="me"><b>${VOICE.own}</b>${esc(t.craft)}</div><div class="ai"><b>${VOICE.ai}</b>${esc(t.ai)}</div></div>`
      + `<div class="tool"><b>${t.own ? "You already have: " : "Free way in: "}</b>${esc(t.tool)}${linkRow(t.own ? "Official page" : "Free to try", t.links)}</div>`
      + (t.example ? `<div class="tpr"><b>Try this prompt</b><p class="pr" id="${pre}${i + 1}">${esc(t.example)}</p><p class="row"><button class="btn alt sm cp" type="button" data-src="${pre}${i + 1}">Copy</button><span class="ok" role="status"></span></p></div>` : "")
      + `</article>`;
  });
  h += `<h2 class="ph">The skill to keep growing</h2><div class="tile keep"><h3>Your craft</h3><p>${esc(p.craft)} Do some of this by hand every week, even where AI could do it. That practice is what lets you judge AI’s work.</p></div>`;
  h += `<h2 class="ph">Guardrails</h2><div class="grid2">${p.guardrails.map(g => `<div class="tile"><h3>${esc(g.title)}</h3><p>${esc(g.text)}</p>`
    + (g.link ? `<p class="glink">${ext(g.link.url, esc(g.link.name))}</p>` : "") + "</div>").join("")}</div>`;
  h += `<h2 class="ph">Your first four weeks</h2><div class="weeks">${p.weeks.map(w => `<div class="wk"><strong>${esc(w.when)}</strong><p>${esc(w.text)}</p></div>`).join("")}</div>`;
  if (p.startingOut) {
    h += `<h2 class="ph">Building real skills as you start</h2><div class="tile"><ul class="tight">${p.startingOut.map(e => `<li>${esc(e)}</li>`).join("")}</ul></div>`;
  }
  if (p.team) {
    const t = p.team;
    h += `<h2 class="ph">Upskilling a team of ${esc(t.size)}</h2><p class="pnote">A 90-day plan with ${esc(t.hours)} a week of protected learning time.</p>`
      + `<div class="weeks">${t.months.map(m => `<div class="wk one"><div><strong>${esc(m.when)}</strong><p>${esc(m.text)}</p></div></div>`).join("")}</div>`
      + (t.cards.length ? `<div class="grid2 mt12">${t.cards.map(c => `<div class="tile"><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div>`).join("")}</div>` : "")
      + `<div class="tile mt12"><h3>A one-page AI policy to start from</h3><p>Edit the brackets, then share it.</p><div class="policy">${esc(t.policy)}</div></div>`
      + `<div class="tile mt12"><h3>Paying for it</h3><p>${esc(t.funding)}</p></div>`;
  }
  if (p.local.place === "other") h += `<h2 class="ph">Help near you</h2><div class="tile"><p>${esc(p.local.note)}</p></div>`;
  else {
    h += `<h2 class="ph">Help near you: ${esc(p.local.label)}</h2><p class="pnote">Official sources first. <a ${local}>See all local links</a>.</p>`
      + `<div class="hg">${localPicks(p.local).map(x => ext(x.url, `<b>${esc(x.title)}</b><span>${esc(x.heading)}: ${esc(x.text)}</span>`)).join("")}</div>`;
  }
  h += apps;
  return { html: h, text: planText(p) };
}

/* ---------- the assistant's plan ---------- */

/* A What's new item (pro.json) as a tile like the stack's: what it is, what's new, one Keep in mind and its source. */
function proTile(i) {
  return `<div class="yat"><p class="yain">New in ${esc(i.app)}</p><p class="yanm">${esc(i.title)}</p><p class="yause">${esc(i.what)}</p>`
    + `<p class="yakm"><b>Keep in mind:</b> ${esc(i.keepInMind)}</p><p class="yaso">${ext(i.url, esc(`${i.by}’s note`))}. Checked ${esc(dayLabel(i.checked))}.</p></div>`;
}

/* Everything the written plan needs from our lists, for a checked request (checkAssistRequest): the same grounding the
   server used, so an id means the same thing on both sides, and the items by id. */
export function planFacts(req) {
  const g = grounding(req);
  const items = new Map([...g.stack.already, ...g.stack.free, ...(g.stack.paid ? [g.stack.paid] : [])].map(x => [x.key, { kind: "stack", x }]));
  for (const i of g.pro) items.set(i.id, { kind: "pro", x: i });
  const local = localHelp(req.answers.place);
  return { ...g, items, level: req.level, near: localPicks(local)[0] ?? null, placeLabel: local.label };
}

/* The written plan as plain text, for "Copy my plan": the assistant's words and our facts, with their sources. */
export function writtenText(plan, f) {
  const lines = [`HI AI: YOUR PLAN`, plan.title, "", plan.intro, "", `${VOICE.own}: ${plan.skills}`];
  if (plan.start.length) {
    lines.push("", "START WITH");
    for (const s of plan.start) {
      const it = f.items.get(s.id);
      if (!it) continue;
      const name = it.kind === "pro" ? it.x.title : it.x.name;
      const src = it.kind === "pro" ? it.x.url : it.x.src[0].url;
      lines.push(`- ${name}: ${s.use || (it.kind === "pro" ? it.x.what : it.x.use)} (${src})`);
    }
  }
  lines.push("", f.level === "pro" ? "YOUR WORKFLOW" : "YOUR FIRST FOUR WEEKS", ...plan.steps.map(s => `${s.head}: ${s.text}`));
  if (plan.prompt) lines.push("", "A PROMPT TO COPY", plan.prompt);
  if (plan.checks.length) lines.push("", f.level === "pro" ? "YOUR CHECKPOINTS" : "BEFORE ANYTHING GOES OUT", ...plan.checks.map(c => `- ${c}`));
  if (plan.words.length) lines.push("", "WORDS", ...plan.words.map(w => `- ${WORDS[w].word}: ${WORDS[w].means}`));
  if (plan.unchecked.length) lines.push("", `We haven’t checked yet: ${plan.unchecked.join(", ")}.`);
  lines.push("", `Spend on top: ${f.stack.paid ? `${f.stack.paid.name}. ${f.stack.paid.who}` : f.stack.paidNone}`);
  if (f.near) lines.push(`Help near you (${f.placeLabel}): ${f.near.title}, ${f.near.url}`);
  lines.push("", "Written with Claude, by Anthropic, from your answers. Apps, features and prices from HI AI’s checked lists.");
  return `${lines.join("\n")}\n`;
}

/* Show the assistant's plan in root. reply: readAssist()'s { kind: "plan", language, plan }; f: planFacts(). The frame
   and our facts are HTML we escape; every word the assistant wrote is set with textContent, with its language. links:
   { apps, howItWorks } addresses from this page. */
export function renderWritten(root, reply, f, links = {}) {
  const { plan, language } = reply;
  const doc = root.ownerDocument;
  const tiles = plan.start.map(s => {
    const it = f.items.get(s.id);
    return it ? (it.kind === "pro" ? proTile(it.x) : tile(it.x)) : "";
  }).join("");
  const jobs = plan.jobs.map(id => f.jobs.find(j => j.id === id)?.title).filter(Boolean);
  const words = plan.words.map(w => `<b>${esc(WORDS[w].word)}</b>: ${esc(WORDS[w].means)}`).join(" ");
  const spend = f.stack.paid ? `${esc(f.stack.paid.name)}. ${esc(f.stack.paid.who)}` : esc(f.stack.paidNone);
  const lvl = f.level === "pro";
  root.innerHTML = `<article class="plcard"><p class="tag on-ink">Your plan</p><h3 class="pltitle" data-ai="title"></h3><p class="plintro" data-ai="intro"></p>`
    + `<p class="plskills"><b>${VOICE.own}</b> <span data-ai="skills"></span></p>`
    + (jobs.length ? `<p class="pljobs">Built on ${jobs.map(t => `<b>${esc(t)}</b>`).join(" and ")}, from the jobs for your work.</p>` : "")
    + (tiles ? `<h4>Start with what you have</h4><div class="yatiles">${tiles}</div>` : "")
    + `<h4>${lvl ? "Your workflow" : "Your first four weeks"}</h4><ol class="plsteps" data-ai="steps"></ol>`
    + (plan.prompt ? `<h4>A prompt to copy</h4><p class="pr" id="plPrompt" data-ai="prompt"></p><p class="row"><button class="btn alt sm cp" type="button" data-src="plPrompt">Copy</button><span class="ok" role="status"></span></p>` : "")
    + (plan.checks.length ? `<h4>${lvl ? "Your checkpoints" : "Before anything goes out"}</h4><ul class="plchecks" data-ai="checks"></ul>` : "")
    + (words ? `<p class="yawords"><b>Words on this card:</b> ${words}</p>` : "")
    + (plan.unchecked.length ? `<div class="yanc"><p><b>We haven’t checked these yet</b></p><ul data-ai="unchecked"></ul></div>` : "")
    + `<p class="plspend"><b>Spend on top:</b> ${spend}</p>`
    + (f.near ? `<p class="plnear"><b>Help near you, ${esc(f.placeLabel)}:</b> ${ext(f.near.url, esc(f.near.title))}</p>` : "")
    + `<p class="ainote">Written with Claude, by Anthropic, from your answers. Apps, features and prices come from our checked lists, with their sources and dates. Check anything important. <a href="${esc(links.howItWorks ?? "/how-it-works/")}">How this works</a>.</p>`
    + `<div class="actions"><button class="btn" id="plCopy" type="button">Copy my plan</button>${links.apps ? `<a class="btn alt" href="${esc(links.apps)}">Choose the apps for this plan</a>` : ""}<span class="ok" id="plCopied" role="status"></span></div></article>`;
  const slot = k => root.querySelector(`[data-ai="${k}"]`);
  const say = (node, text) => { node.textContent = text; node.lang = language; return node; };
  const add = (parent, tag, text) => parent.appendChild(say(doc.createElement(tag), text));
  say(slot("title"), plan.title);
  if (plan.intro) say(slot("intro"), plan.intro); else slot("intro").remove();
  say(slot("skills"), plan.skills);
  const uses = root.querySelectorAll(".yatiles .yat");
  plan.start.filter(s => f.items.has(s.id)).forEach((s, i) => { const u = uses[i]?.querySelector(".yause"); if (u && s.use) say(u, s.use); });
  for (const s of plan.steps) {
    const li = doc.createElement("li");
    add(li, "b", s.head);
    add(li, "span", s.text);
    slot("steps").appendChild(li);
  }
  if (plan.prompt) say(slot("prompt"), plan.prompt);
  for (const c of plan.checks) add(slot("checks"), "li", c);
  for (const n of plan.unchecked) {
    const li = add(slot("unchecked"), "li", "");
    add(li, "b", n);
    li.append(doc.createTextNode(": we haven’t looked at what it can do, so it isn’t in your plan."));
    li.lang = "en";
  }
}

/* ---------- the page script's part (src/main.js calls it) ---------- */

// What the page says when the assistant can't help. The plan from the answers alone is always there.
const AI_SAID = {
  busy: "Busy right now. Here’s the plan from your answers; try again in a minute.",
  limit: "That’s all the written plans we can do today. Here’s the plan from your answers.",
  off: "Our assistant is off for now. Here’s the plan from your answers.",
  invalid: "We couldn’t use one of your answers. Change it and try again.",
  refused: "We couldn’t write this one. Here’s the plan from your answers.",
  cut: "That stopped part way. Here’s the plan from your answers; try again for the written one.",
  error: "Something went wrong. Here’s the plan from your answers.",
};
const NOTE = {
  new: "One quick question, then your plan. Written with Claude, from your answers.",
  nov: "A question or two, then your plan. Written with Claude, from your answers.",
  pro: "Two quick questions, then your plan. Written with Claude, from your answers.",
};

/* Run the plan page; nothing happens elsewhere. work: the kind of work picked earlier in the visit; place: the place
   the page script has; links: { apps, local, howItWorks } addresses from this page; img(role): the work's picture as
   HTML. Returns { setLive, setPlace } for the page script's status check, or null when this isn't the plan page. */
export function mountPlanPage({ work = "", place = "", links = {}, img = () => "", copy = () => {} } = {}) {
  const $ = id => document.getElementById(id);
  const form = $("plForm");
  if (!form) return null;
  const doc = document;
  const checked = name => [...doc.querySelectorAll(`input[name="${name}"]:checked`)].map(i => i.value);
  const pick = (name, v) => { const i = $(`${name}-${v}`); if (i) i.checked = true; return !!i; };
  let live = null, placeTouched = false, busy = false, convo = null;

  /* The ideas under the goal: E's jobs for the picked work, as buttons that fill the goal and put that job first. */
  let job = "";
  function ideas() {
    const role = checked("plWork")[0];
    job = "";
    const jobs = role && role !== "other" ? ROLES[role].tasks : [];
    $("plIdeas").innerHTML = jobs.length
      ? jobs.map((t, i) => `<button type="button" class="plidea" data-job="j${i + 1}" aria-pressed="false">${esc(t.title)}</button>`).join("")
      : `<span class="plnone">${role ? "Say it in your own words above." : "Pick your work for ideas."}</span>`;
  }
  $("plIdeas").addEventListener("click", e => {
    const b = e.target.closest("[data-job]");
    if (!b) return;
    const on = b.getAttribute("aria-pressed") !== "true";
    for (const x of $("plIdeas").querySelectorAll("[data-job]")) x.setAttribute("aria-pressed", String(on && x === b));
    job = on ? b.dataset.job : "";
    if (on && !$("plGoal").value.trim()) $("plGoal").value = b.textContent;
  });
  /* Pay ticks follow the app ticks; the team row shows for people running a business or a team. */
  function sync() {
    for (const p of doc.querySelectorAll('input[name="plPay"]')) {
      const on = $(`pl-app-${p.value}`).checked;
      p.disabled = !on;
      if (!on) p.checked = false;
    }
    $("plTeam").hidden = checked("plAud")[0] !== "owner";
  }
  form.addEventListener("change", e => {
    if (e.target.name === "plWork") ideas();
    if (e.target.name === "plPlace") { placeTouched = true; showPlace(e.target.value); }
    sync();
  });
  function showPlace(v) {
    place = v;
    $("plWhere").textContent = v === "other" ? "Working somewhere we don’t cover yet" : `Working in ${PLACES[v]}`;
  }
  $("plPlaceGo").addEventListener("click", () => {
    const open = $("plPlaces").hidden;
    $("plPlaces").hidden = !open;
    $("plPlaceGo").setAttribute("aria-expanded", String(open));
  });

  // Start from what we know: the work picked earlier, the edition's or guessed place, and the home card's sentence.
  if (work && Object.hasOwn(ROLES, work)) pick("plWork", work);
  if (Object.hasOwn(PLACES, place)) { pick("plPlace", place); showPlace(place); }
  let carried = "";
  try { carried = sessionStorage.getItem(CARRY_KEY) || ""; sessionStorage.removeItem(CARRY_KEY); } catch { /* private mode: nothing carried */ }
  if (carried) {
    $("plGoal").value = carried.slice(0, MAX_GOAL);
    const p = picksFrom(carried);
    const said = [];
    if (p.role && pick("plWork", p.role)) said.push(WORK[p.role]?.chip ?? ROLES[p.role].label);
    if (p.audience && pick("plAud", p.audience)) said.push(AUDIENCE[p.audience].toLowerCase());
    if (p.experience) pick("plExp", p.experience);
    for (const k of p.apps) { const i = $(`pl-app-${k}`); if (i) { i.checked = true; said.push(S.apps[k].short); } }
    if (p.place && Object.hasOwn(PLACES, p.place)) { pick("plPlace", p.place); showPlace(p.place); placeTouched = true; }
    $("plFrom").textContent = said.length ? `From your sentence: ${said.join(", ")}. Change anything that’s off.` : "We kept your sentence below. Tap what fits.";
  }
  ideas();
  sync();

  /* The answers as the assistant takes them, or why not. */
  function answers() {
    const role = checked("plWork")[0], experience = checked("plExp")[0];
    if (!role) return { why: "Pick your work first.", focus: doc.querySelector('input[name="plWork"]') };
    if (!experience) return { why: "Pick how much you use AI now.", focus: doc.querySelector('input[name="plExp"]') };
    const paid = new Set(checked("plPay"));
    const audience = checked("plAud")[0] ?? "person";
    return {
      raw: {
        answers: {
          role, audience, place: Object.hasOwn(PLACES, place) ? place : "other", budget: checked("plBudget")[0] ?? "0", experience,
          apps: checked("plApp").map(key => ({ key, paid: paid.has(key) })), ...(audience === "owner" ? { teamSize: checked("plTeam")[0] ?? "1-5" } : {}),
        },
        goal: $("plGoal").value.trim().slice(0, MAX_GOAL), job, turns: [], changes: [],
      },
    };
  }

  /* The plan from the answers alone, shown at once; it stays as the fallback, and behind a fold once the written
     plan arrives. */
  let rulesText = "";
  function showRules(raw, into) {
    const a = raw.answers;
    const sinks = raw.job ? [ROLES[a.role].tasks[Number(raw.job.slice(1)) - 1]?.sink].filter(Boolean) : [];
    const ea = engineAnswers({ ...a, goal: raw.goal, sinks });
    if (!ea) return;
    const note = planNote(ea);
    const r = rulesHtml(ea, { img: img(ea.role), local: `href="${esc(links.local ?? "#local")}"`, apps: planCardHtml(note, links.apps ?? "#"), pre: into === "plOut" ? "pp" : "pr" });
    $(into).innerHTML = r.html + (into === "plOut" ? `<div class="actions"><button class="btn" id="plCopy" type="button">Copy my plan</button><span class="ok" id="plCopied" role="status"></span></div>` : "");
    rulesText = r.text + (note.text ? `\nYOUR APPS\n${note.text}\n` : "");
    if (into === "plOut") $("plCopy").onclick = () => copy(rulesText, $("plCopied"));
  }

  const chat = (cls, text, lang = "") => {
    const li = doc.createElement("li");
    li.className = cls;
    li.textContent = text;
    if (lang) li.lang = lang;
    $("plTurns").appendChild(li);
  };
  function stopAsking(said) {
    $("plQ").hidden = true;
    $("plChatSaid").textContent = said;
  }
  /* One call to the assistant with the conversation so far. Shows its question, or its plan in place of the plan from
     the answers alone. */
  async function call() {
    if (busy || !convo) return;
    busy = true;
    $("plQ").hidden = true;
    $("plChatSaid").textContent = convo.changes.length ? "Changing your plan…" : convo.turns.length >= QUESTIONS[convo.level] ? "Writing your plan…" : "Thinking…";
    $("plChange").querySelector("button").disabled = true;
    let r = null;
    try {
      const res = await fetch("/api/assist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...convo.base, turns: convo.turns, changes: convo.changes }) });
      const text = await res.text();
      r = JSON.parse(text);
      if (!res.ok && !r?.error) r = { error: res.status === 429 ? "busy" : "error" };
    } catch (err) {
      console.warn("The plan assistant didn’t answer:", err.name);
      r = { error: "error" };
    }
    busy = false;
    $("plChange").querySelector("button").disabled = false;
    if (!r || r.error || (r.kind !== "ask" && r.kind !== "plan")) {
      stopAsking(AI_SAID[r?.error] ?? AI_SAID.error);
      if (convo.changes.length) convo.changes.pop();
      return;
    }
    if (r.kind === "ask") {
      convo.lang = r.language;
      chat("plaq", r.question, r.language);
      convo.q = r.question;
      $("plChoices").innerHTML = "";
      for (const c of r.choices) {
        const b = doc.createElement("button");
        b.type = "button";
        b.className = "plchoice";
        b.textContent = c;
        b.lang = r.language;
        b.addEventListener("click", () => answer(c));
        $("plChoices").appendChild(b);
      }
      $("plAns").value = "";
      $("plQ").hidden = false;
      $("plChatSaid").textContent = "";
      ($("plChoices").querySelector("button") ?? $("plAns")).focus({ preventScroll: true });
      return;
    }
    // The plan: written in place of the plan from the answers alone, which moves behind the fold.
    const facts = planFacts(convo.req);
    renderWritten($("plOut"), r, facts, { apps: links.apps, howItWorks: links.howItWorks });
    const text = writtenText(r.plan, facts);
    $("plCopy").onclick = () => copy(text, $("plCopied"));
    if (!convo.rulesMoved) { showRules(convo.base, "plRules"); convo.rulesMoved = true; }
    $("plRulesWrap").hidden = false;
    $("plOutHDek").textContent = "Written with Claude from your answers. Facts and prices from our checked lists.";
    stopAsking(convo.changes.length ? "Changed." : "Here’s your plan.");
    const left = MAX_CHANGES - convo.changes.length;
    $("plChange").hidden = false;
    $("plChangeForm").hidden = left <= 0;
    $("plChangeSaid").textContent = left <= 0 ? "That’s the final version. Copy it, or change your answers above and make a new one."
      : left === 1 ? "One more change, then the plan is final." : "Two changes at most, then the plan is final.";
    if (convo.changes.length) $("plOut").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function answer(text) {
    const a = text.trim().slice(0, MAX_ANSWER);
    if (!a || busy || !convo?.q) return;
    chat("plaa", a);
    convo.turns.push({ q: convo.q, a });
    convo.q = "";
    call();
  }
  $("plAnsForm").addEventListener("submit", e => { e.preventDefault(); answer($("plAns").value); });
  $("plChangeForm").addEventListener("submit", e => {
    e.preventDefault();
    const c = $("plChangeText").value.trim().slice(0, MAX_ANSWER);
    if (!c || busy || !convo || convo.changes.length >= MAX_CHANGES) return;
    convo.changes.push(c);
    $("plChangeText").value = "";
    call();
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const got = answers();
    if (got.why) { $("plSaid").textContent = got.why; got.focus?.focus(); return; }
    const check = checkAssistRequest(got.raw);
    if (!check.ok) { $("plSaid").textContent = AI_SAID.invalid; console.warn("Plan answers didn’t check out:", check.why); return; }
    $("plSaid").textContent = "";
    // A new plan each time: the conversation starts again from these answers.
    convo = { base: got.raw, req: check.req, level: check.req.level, turns: [], changes: [], q: "", rulesMoved: false };
    $("pl-out").hidden = false;
    $("plOutHDek").textContent = "Built from your answers.";
    $("plRulesWrap").hidden = true;
    $("plRules").innerHTML = "";
    $("plChange").hidden = true;
    $("plTurns").textContent = "";
    showRules(got.raw, "plOut");
    $("pl-out").scrollIntoView({ behavior: "smooth", block: "start" });
    if (live === false) { $("plChat").hidden = true; return; }
    $("plChat").hidden = false;
    $("plChatNote").textContent = NOTE[check.req.level];
    call();
  });

  return {
    setLive(v) { live = !!v; },
    setPlace(v) {
      if (placeTouched || !Object.hasOwn(PLACES, v)) return;
      pick("plPlace", v);
      showPlace(v);
    },
  };
}
