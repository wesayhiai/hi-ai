// The Your apps page (/your-apps/, 11 Dec 2026) and the "Your apps" card at the end of every plan. The page asks four
// things: your work and where you do it, the apps you use (and whether you pay for each), what you'd spend on top,
// and where you've got to with AI, in the same plain answers as the plan. The stack comes from src/plan/stack.js,
// rules only. The questions are in the page from the build (scripts/pages.mjs appsFrom), so nothing moves as it
// loads; the page script fills the stack as people answer. Nothing is sent anywhere, logged or kept.
// Everything above mountYourApps is pure (data in, HTML text out), so the build and the tests share it.
import ROLES from "./data/roles.json" with { type: "json" };
import W from "./data/work.json" with { type: "json" };
import LOCAL from "./data/local.json" with { type: "json" };
import OPTIONS from "./data/options.json" with { type: "json" };
import { STACK as S, checkStackAnswers, buildStack } from "./plan/stack.js";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const NEW_TAB = '<span class="vh">, opens in a new tab</span>';
const ext = (url, inner) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${inner}${NEW_TAB}</a>`;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/* "2026-12-11" as "11 December 2026". */
const dayLabel = iso => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

/* The page's address on the site or an edition: /your-apps/ or /mallorca/your-apps/. */
export const APPS_PATH = "your-apps";
export function appsHref(ed = "") {
  return `/${ed ? `${ed}/` : ""}${APPS_PATH}/`;
}

// The page's parts, for the landing's links and the tests.
export const APPS_SECTIONS = [["ya-ask", "Your answers"], ["ya-stack", "Your stack"], ["ya-how", "How we build it"]];
// What the page says before any app is picked. The page script swaps in the stack.
const START = "Pick the apps you use, and your stack shows here: the AI already in them, what’s free to add and one paid step at most.";

/* The landing: the heading, what the page does and links to its parts. mark: the split circle. */
export function appsLanding(mark) {
  return `<div class="wrap wide">\n<section class="land" aria-labelledby="pageH">\n  <div class="landt">\n`
    + `    <p class="dk ai">Your apps</p>\n    <h1 id="pageH">The AI already in your apps, <mark>and what to add.</mark></h1>\n`
    + `    <p class="lede">Tell us your work, the apps you use and what you’d spend. You get a stack: the AI already in your apps, what’s free to add, and one paid step at most. Free, whatever your level.</p>\n`
    + `    <nav class="landl" aria-label="On this page">${APPS_SECTIONS.map(([id, t]) => `<a href="#${id}" data-go="${id}">${t}</a>`).join("")}</nav>\n`
    + `  </div>\n  ${mark}\n</section>\n</div>\n`;
}

/* One radio or checkbox chip. */
const chip = (name, type, value, text, checked, id = `${name}-${value}`) =>
  `<label><input type="${type}" name="${name}" id="${id}" value="${esc(value)}"${checked ? " checked" : ""}><span>${esc(text)}</span></label>`;

/* The four questions, the stack under them and how it's built. place: the edition's place, picked to start with. Every
   question is buttons, the work in the pills' own words (11 Dec 2026, with the plan page: "the drop down is
   confusing"). */
export function appsSections({ place = "" } = {}) {
  const head = (h, dek) => `  <div class="sechead"><h2>${h}</h2><p class="dek">${dek}</p></div>\n`;
  const roles = [...Object.entries(W.work).map(([k, w]) => [k, w.chip]), ["other", "Something else"]].map(([k, t]) => chip("yaRole", "radio", k, t, k === "other")).join("");
  const places = Object.entries(LOCAL.places).map(([k, v]) => chip("yaPlace", "radio", k, v, k === (place || "other"))).join("");
  const groups = S.groups.map(g => `<div class="yagrp"><p class="yagn">${esc(g.name)}</p><ul class="yaapps">${g.apps.map(k => {
    const app = S.apps[k];
    const pay = app.payOnly ? `<span class="yapay yaonly">Paid plans only</span>`
      : `<label class="yapay"><input type="checkbox" name="yaPay" id="ya-pay-${k}" value="${k}" disabled><span>I pay for it</span></label>`;
    return `<li class="yaapp"><label class="yaon"><input type="checkbox" name="yaApp" id="ya-app-${k}" value="${k}"><span>${esc(app.name)}</span></label>${pay}</li>`;
  }).join("")}</ul></div>`).join("\n");
  const budgets = Object.entries(S.budgets).map(([k, b]) => chip("yaBudget", "radio", k, b.label, k === "0")).join("");
  const levels = Object.entries(OPTIONS.experience).map(([k, t]) => chip("yaExp", "radio", k, t, k === "never")).join("");
  const how = [
    ["Your apps first", "Before anything new, we look for the AI already in the apps you use and pay for."],
    ["Checked on the maker’s own page", "Every feature and price links its source, with the day we checked it. If a source rules out your plan or country, it isn’t in your stack, and if we can’t confirm it, we say so."],
    ["One paid step at most", "Never over what you said you’d spend, and never while you’re just starting. Prices as each maker’s page showed them."],
    ["Nothing sponsored", "No app maker pays to be in a stack, and there are no affiliate links. Your answers stay on your device."],
  ];
  return [
    `<section class="wsec ya" id="ya-ask">\n${head("Tell us four things", "Your stack changes as you answer. Nothing leaves your device, and nothing is kept.")}`
      + `<div class="yaform card">\n`
      + `  <fieldset class="q"><legend><span class="n">1</span>Your work, and where you do it</legend>`
      + `<fieldset class="plsub"><legend>Your work</legend><div class="chips">${roles}</div></fieldset>`
      + `<fieldset class="plsub"><legend>Where you work</legend><div class="chips">${places}</div></fieldset></fieldset>\n`
      + `  <fieldset class="q"><legend><span class="n">2</span>The apps you use <span class="hint">pick any, and tick the ones you pay for, even if work pays</span></legend>\n${groups}\n  </fieldset>\n`
      + `  <fieldset class="q"><legend><span class="n">3</span>What you’d spend on top, each month</legend><div class="chips">${budgets}</div></fieldset>\n`
      + `  <fieldset class="q"><legend><span class="n">4</span>Where you’ve got to with AI</legend><div class="chips">${levels}</div></fieldset>\n`
      + `</div>\n</section>`,
    `<section class="wsec ya" id="ya-stack">\n${head("Your stack", "The AI already in your apps first, then what’s free to add, then one paid step at most.")}`
      + `<p class="vh" id="yaSaid" role="status"></p>\n<div id="yaOut"><p class="empty">${START}</p></div>\n<div id="yaOffer"></div>\n</section>`,
    `<section class="wsec ya" id="ya-how">\n${head("How we build it", "The same rules for everyone, whatever apps you use.")}`
      + `<p class="upd">Features checked ${esc(dayLabel(S.checked))}</p>\n<div class="grid2">\n`
      + how.map(([t, x]) => `  <div class="tile"><h3>${t}</h3><p>${x}</p></div>`).join("\n") + "\n</div>\n</section>",
  ].join("\n\n");
}

/* A source line: the maker's pages, where a price was shown, and the day we checked. */
function sources(x) {
  const links = x.src.map(s => ext(s.url, esc(s.name))).join('<span aria-hidden="true"> · </span>');
  return `<p class="yaso">${x.shown ? `Shown: ${esc(x.shown)}. ` : ""}${links}. Checked ${esc(dayLabel(x.date))}.</p>`;
}

/* One app or feature, with what it's for, who gets it or its price, one Keep in mind and its sources. The plan page
   (src/planpage.js) shows the same tiles, with the assistant's own line in place of what it's for (.yause). */
export function tile(x) {
  const top = x.tag || x.status ? `<p class="yain">${x.tag ? esc(x.tag) : ""}${x.status ? ` <span class="yast">${esc(x.status)}</span>` : ""}</p>` : "";
  return `<div class="yat">${top}<p class="yanm">${esc(x.name)}</p><p class="yause">${esc(x.use)}</p>`
    + `<p class="yawho"><b>${esc(x.whoLabel)}:</b> ${esc(x.who)}</p><p class="yakm"><b>Keep in mind:</b> ${esc(x.keep)}</p>${sources(x)}</div>`;
}

/* A stack (buildStack) as the page shows it. */
export function stackHtml(s) {
  const none = t => `<p class="none">${esc(t)}</p>`;
  const nc = s.nc.length ? `<div class="yanc"><p><b>Couldn’t confirm</b></p><ul>${s.nc.map(n => `<li><b>${esc(n.title)}.</b> ${esc(n.text)} ${ext(n.url, "Source")}.</li>`).join("")}</ul></div>` : "";
  const already = `<div class="yaalready"><p class="yatag">Already in your apps</p>`
    + `<h4>${s.already.length ? "Before anything new: the AI already in the apps you use." : "Before anything new, we looked for AI in your apps."}</h4>`
    + (s.already.length ? `<div class="yatiles">${s.already.map(tile).join("")}</div>` : none(s.alreadyNone)) + nc + "</div>";
  const col = (cls, title, sub, items, empty) => `<div class="yacol ${cls}"><h4>${title} <small>${sub}</small></h4>${items.length ? items.map(tile).join("") : none(empty)}</div>`;
  const srcLink = x => (x.src ? ` <span class="yaso">${ext(x.src[0].url, "Source")}, checked ${esc(dayLabel(x.date))}.</span>` : "");
  const links = s.links.map(l => `<li>${esc(l.text)}${srcLink(l)}${l.keep ? ` <span class="yakm">Keep in mind: ${esc(l.keep)}</span>` : ""}</li>`).join("");
  const out = s.out.length
    ? s.out.map(o => `<li><b>${esc(o.name)}.</b> ${esc(o.text)}${o.price ? ` <span class="yaso">${esc(o.price)}</span>` : ""}${srcLink(o)}</li>`).join("")
    : "<li>Nothing to leave out.</li>";
  const checks = s.checks.length ? `<div><h4>Checkpoints</h4><ul>${s.checks.map(c => `<li>${esc(c)}</li>`).join("")}</ul></div>` : "";
  const words = s.words.map(([t, d]) => `<b>${esc(t)}</b>: ${esc(d)}`).join(" ");
  return `<article class="yacard" aria-labelledby="yaH">`
    + `<header class="yahead"><h3 id="yaH">Your apps, for your work</h3><span class="yalv">${esc(s.experience)}</span></header>`
    + `<p class="yatold">What you told us: ${esc(s.told)}</p><p class="yaopen">${esc(s.open)}</p>`
    + `<p class="yayours"><b>Stays yours</b> ${esc(s.stays)}</p>${already}`
    + `<div class="yalayers">${col("yafree", "Free to add", "Costs nothing", s.free, s.freeNone)}${col("yapaid", "One paid step", "Only when it earns its keep", s.paid ? [s.paid] : [], s.paidNone)}</div>`
    + `<div class="yapair"><div><h4>How they fit together</h4><ul>${links}</ul></div>`
    + `<div><h4>Set up first</h4><ol>${s.setup.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>`
    + `<div><h4>Leave out for now</h4><ul>${out}</ul></div>`
    + `<div><h4>What it costs</h4><p class="yacost"><b>${esc(s.cost.now)}</b> ${esc(s.cost.line)}</p><p class="yanote">On top of what you pay now. Prices as each maker’s page showed them.</p></div>${checks}</div>`
    + `<p class="yawords"><b>${s.level === "pro" && s.words.length === 1 ? "One word that’s new" : "New words"}:</b> ${words}</p>`
    + `<p class="yamoment"><small>What you get back</small> ${esc(s.moment)}</p>`
    + `<p class="yafine">Nothing here is sponsored. No app maker pays to be in a stack, and there are no affiliate links.</p></article>`;
}

/* The set-up offer, after the stack and apart from it. Its price and length aren't set yet (stack.json "offer"):
   until they are, previews show "€[set]" and a live build leaves the box out (showUnset). */
export function offerHtml(level, { showUnset = false } = {}) {
  const o = S.offer;
  if (!o.price && !showUnset) return "";
  const [title, text] = o.levels[level];
  return `<aside class="yaoffer" aria-label="Set it up with us"><p><b>Want a hand?</b> ${esc(title)}. ${esc(text)}</p>`
    + `<p class="yafee">${esc(o.price ?? "€[set]")} <small>· fixed price · ${esc(o.length ?? "[length to set]")}</small></p>`
    + `<p class="row"><button class="btn" type="button" id="yaBook">Set it up with us</button><span class="ok" id="yaBookSaid" role="status"></span></p>`
    + `<p class="yasmall">From Not Bad Studio, which runs HI AI. Your stack above is the same whether you book or not.</p></aside>`;
}

/* The "Your apps" card at the end of every plan (src/plan/stack.js planNote): the AI already in the apps they said
   they pay for, and a link to the page for the rest. href: the page's address from where the plan is. */
export function planCardHtml(note, href) {
  const items = note.names.map(n => `<li><b>${esc(n.name)}</b> <span>${esc(n.tag)}${n.status ? ` · ${esc(n.status)}` : ""}</span></li>`).join("");
  const line = note.names.length
    ? "Before anything new: the AI already in the apps you pay for. Each one checked on its maker’s page."
    : "Tell us which apps you use, and we’ll show the AI already in them, what’s free to add and one paid step at most.";
  return `<h2 class="ph">Your apps</h2><div class="tile yaplan"><h3>${note.names.length ? "Already in your apps" : "The AI already in your apps"}</h3><p>${line}</p>`
    + (items ? `<ul class="yachips">${items}</ul>` : "")
    + (note.unsure ? `<p class="yanote">Your accounting app or assistant may have more. Pick it on the page to check.</p>` : "")
    + `<p class="glink"><a href="${esc(href)}">Choose the apps for this plan</a></p></div>`;
}

/* ---------- the page script's part (src/main.js calls it) ---------- */

/* Fill the stack as people answer, on the Your apps page; nothing happens elsewhere. work: the kind of work picked
   earlier in the visit, if any; place: the place the page script has. Returns a function that moves the place to a
   later guess, unless the visitor picked one. showUnset: show the set-up offer with its price still to set. */
export function mountYourApps({ work = "", place = "", showUnset = false } = {}) {
  const $ = id => document.getElementById(id);
  const out = $("yaOut");
  if (!out) return () => {};
  let placeTouched = false;
  const checked = name => [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(i => i.value);
  const pick = (name, v) => { const i = $(`${name}-${v}`); if (i) i.checked = true; };
  if (work && Object.hasOwn(ROLES, work)) pick("yaRole", work);
  if (place && Object.hasOwn(LOCAL.places, place)) pick("yaPlace", place);
  function render() {
    const paid = new Set(checked("yaPay"));
    for (const p of document.querySelectorAll('input[name="yaPay"]')) {
      const on = $(`ya-app-${p.value}`).checked;
      p.disabled = !on;
      if (!on) p.checked = false;
    }
    const r = checkStackAnswers({
      role: checked("yaRole")[0] ?? "other", place: checked("yaPlace")[0] ?? "other", budget: checked("yaBudget")[0] ?? "0", experience: checked("yaExp")[0] ?? "never",
      apps: checked("yaApp").map(key => ({ key, paid: paid.has(key) })),
    });
    if (!r.ok) return;
    const s = buildStack(r.answers);
    if (!r.answers.apps.length) {
      out.innerHTML = `<p class="empty">${START}</p>`;
      $("yaOffer").innerHTML = "";
      $("yaSaid").textContent = "";
      return;
    }
    out.innerHTML = stackHtml(s);
    $("yaOffer").innerHTML = offerHtml(s.level, { showUnset });
    $("yaBook")?.addEventListener("click", () => { $("yaBookSaid").textContent = "Booking isn’t open yet. Prices and times are still being set."; });
    $("yaSaid").textContent = `Your stack: ${s.already.length} already in your apps, ${s.free.length} free to add, ${s.paid ? "one paid step" : "no paid step"}.`;
  }
  $("ya-ask").addEventListener("change", e => {
    if (e.target.name === "yaPlace") placeTouched = true;
    render();
  });
  render();
  return v => {
    if (placeTouched || !Object.hasOwn(LOCAL.places, v)) return;
    pick("yaPlace", v);
    render();
  };
}
