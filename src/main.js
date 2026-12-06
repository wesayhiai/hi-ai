// The home page: the question sheet, the plan, the AI-written starter plan, the weekly issue, the reading list and
// local help. Behaviour follows the prototype (docs/prototype.html); the plan itself comes from src/plan/engine.js.
import "./fonts.js";
import {
  OPTIONS, ROLES, PLACES, MAX_SINKS, DEFAULTS, checkAnswers, buildPlan, planText, localHelp, localPicks, placeFor, languageFor,
} from "./plan/engine.js";
import FEED from "./data/feed.json" with { type: "json" };
import ISSUE from "./data/stories.json" with { type: "json" };

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/* "2026-12-06" to "6 December 2026", without depending on the browser's locale. */
const longDate = iso => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const ext = (url, inner, cls = "") => `<a${cls ? ` class="${cls}"` : ""} href="${esc(url)}" target="_blank" rel="noopener noreferrer">${inner}</a>`;

/* Fill a row of pill choices (radio or checkbox). Values are option keys; defs are ticked to start. */
function chips(id, name, type, opts, defs) {
  $(id).innerHTML = Object.entries(opts).map(([k, text]) =>
    `<label><input type="${type}" name="${name}" id="${name}-${k}" value="${esc(k)}"${defs.includes(k) ? " checked" : ""}><span>${esc(text)}</span></label>`,
  ).join("");
}
const vals = name => Array.from(document.querySelectorAll(`input[name="${name}"]:checked`), e => e.value);
const val = (name, d) => vals(name)[0] ?? d;

chips("aud", "aud", "radio", OPTIONS.audience, [DEFAULTS.audience]);
chips("tools", "tool", "checkbox", OPTIONS.tools, DEFAULTS.tools);
chips("budget", "budget", "radio", OPTIONS.budget, [DEFAULTS.budget]);
chips("exp", "exp", "radio", OPTIONS.experience, [DEFAULTS.experience]);
chips("sinks", "sink", "checkbox", OPTIONS.timeSinks, DEFAULTS.timeSinks);
chips("concerns", "conc", "checkbox", OPTIONS.worries, DEFAULTS.worries);
chips("size", "size", "radio", OPTIONS.teamSize, [DEFAULTS.teamSize]);
chips("mix", "mix", "checkbox", OPTIONS.teamMix, DEFAULTS.teamMix);
chips("hours", "hours", "radio", OPTIONS.learningHours, [DEFAULTS.learningHours]);
/* The written plan's language: the visitor's own if we have it, and they can change it. */
const lang0 = languageFor(navigator.languages || [navigator.language]);
$("aiLang").innerHTML = Object.entries(OPTIONS.language).map(([k, v]) => `<option value="${k}" lang="${k}"${k === lang0 ? " selected" : ""}>${esc(v)}</option>`).join("");
$("role").innerHTML = Object.entries(ROLES).map(([k, r]) => `<option value="${k}"${k === DEFAULTS.role ? " selected" : ""}>${esc(r.label)}</option>`).join("");

/* ---------- where you work ---------- */
let place = DEFAULTS.place;
let placeTouched = false;
const placeOptions = Object.entries(PLACES).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("");
$("loc").innerHTML = placeOptions;
$("loc2").innerHTML = placeOptions;

function renderLocal() {
  const d = localHelp(place);
  let h = d.note ? `<p class="lnote">${esc(d.note)}</p>` : "";
  for (const g of d.groups) {
    h += `<h3>${esc(g.heading)}</h3><div class="hg">${g.links.map(x => ext(x.url, `<b>${esc(x.title)}</b><span>${esc(x.text)}</span>`)).join("")}</div>`;
  }
  if (d.euNote) h += `<p class="lnote">${esc(d.euNote)}</p>`;
  $("localOut").innerHTML = h;
}
/* Change the place everywhere it shows. byVisitor: they picked it, so a later guess never overrides it. */
function setPlace(v, byVisitor) {
  if (!Object.hasOwn(PLACES, v)) return;
  if (byVisitor) placeTouched = true;
  place = v;
  $("loc").value = v;
  $("loc2").value = v;
  renderLocal();
}
$("loc").addEventListener("change", () => setPlace($("loc").value, true));
$("loc2").addEventListener("change", () => setPlace($("loc2").value, true));
setPlace(place, false);

/* A first guess from the browser's language, used only if the server's guess doesn't arrive. Never "somewhere else". */
function guessFromLanguage() {
  const lang = (navigator.language || "").toLowerCase();
  const region = lang.split("-")[1] || "";
  if (lang.startsWith("es")) return "es";
  if (lang.startsWith("fr")) return "fr";
  if (lang === "en-gb") return "uk";
  if (lang === "en-us") return "us";
  return region ? (placeFor(region) === "other" ? null : placeFor(region)) : null;
}

/* ---------- the plan ---------- */
function answers() {
  const raw = {
    audience: val("aud", DEFAULTS.audience), role: $("role").value, place, tools: vals("tool"), budget: val("budget", DEFAULTS.budget),
    experience: val("exp", DEFAULTS.experience), timeSinks: vals("sink"), worries: vals("conc"), teamSize: val("size", DEFAULTS.teamSize),
    teamMix: vals("mix"), learningHours: val("hours", DEFAULTS.learningHours), language: $("aiLang").value,
  };
  const r = checkAnswers(raw);
  if (!r.ok) console.warn("Answers didn't check out, using defaults:", r.why);
  return r.ok ? r.answers : DEFAULTS;
}

let planTxt = "";
function build() {
  const a = answers();
  const p = buildPlan(a);
  let h = `<div class="sum"><span class="tag on-ink">Your plan</span><h2>Hi, ${esc(p.roleName)}. You lead, and AI supports.</h2>`
    + `<p>${p.experience === "never" ? "Starting from zero is fine. " : ""}Four tasks for ${p.who}, each split into what stays your human intelligence and where <mark>AI can support you</mark>. ${p.haveCount} of them can start with something you already pay for.</p>`
    + `<div class="row"><span>${esc(p.spend)}</span><span>Start with 20 minutes a day</span></div></div>`;
  h += `<h2 class="ph">Your tasks, with AI in support</h2><p class="pnote">Ordered by the time sinks you picked.</p>`;
  p.tasks.forEach((t, i) => {
    h += `<article class="task"><header><h3>${i + 1}. ${esc(t.title)}</h3><span class="cost${t.own ? " have" : ""}">${t.own ? "Likely in your plan" : "Free tier"}</span></header>`
      + `<div class="split"><div class="me"><b>Your human intelligence</b>${esc(t.craft)}</div><div class="ai"><b>AI support</b>${esc(t.ai)}</div></div>`
      + `<div class="tool"><b>${t.own ? "You already have: " : "Free way in: "}</b>${esc(t.tool)}</div></article>`;
  });
  h += `<h2 class="ph">The skill to keep growing</h2><div class="tile keep"><h3>Your human intelligence</h3><p>${esc(p.craft)} Do some of this by hand every week, even where AI could do it. That practice is what lets you judge AI’s work.</p></div>`;
  h += `<h2 class="ph">Guardrails</h2><div class="grid2">${p.guardrails.map(g => `<div class="tile"><h3>${esc(g.title)}</h3><p>${esc(g.text)}</p></div>`).join("")}</div>`;
  h += `<h2 class="ph">Your first four weeks</h2><div class="weeks">${p.weeks.map(w => `<div class="wk"><strong>${esc(w.when)}</strong><p>${esc(w.text)}</p></div>`).join("")}</div>`;
  if (p.startingOut) {
    h += `<h2 class="ph">Building real skills as you start</h2><p class="pnote">AI works best for you as a coach, not a shortcut.</p><div class="tile"><ul class="tight">${p.startingOut.map(e => `<li>${esc(e)}</li>`).join("")}</ul></div>`;
  }
  if (p.team) {
    const t = p.team;
    h += `<h2 class="ph">Upskilling a team of ${esc(t.size)}</h2><p class="pnote">A 90-day plan with ${esc(t.hours)} a week of protected learning time.</p>`
      + `<div class="weeks">${t.months.map(m => `<div class="wk one"><div><strong>${esc(m.when)}</strong><p>${esc(m.text)}</p></div></div>`).join("")}</div>`
      + (t.cards.length ? `<div class="grid2 mt12">${t.cards.map(c => `<div class="tile"><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div>`).join("")}</div>` : "")
      + `<div class="tile mt12"><h3>A one-page AI policy to start from</h3><p>Edit the brackets, then share it.</p><div class="policy">${esc(t.policy)}</div></div>`
      + `<div class="tile mt12"><h3>Paying for it</h3><p>${esc(t.funding)}</p></div>`;
  }
  if (p.local.place === "other") {
    h += `<h2 class="ph">Help near you</h2><div class="tile"><p>${esc(p.local.note)}</p></div>`;
  } else {
    h += `<h2 class="ph">Help near you: ${esc(p.local.label)}</h2><p class="pnote">Official sources first. <a href="#local" data-go="local">See all local links</a>.</p>`
      + `<div class="hg">${localPicks(p.local).map(x => ext(x.url, `<b>${esc(x.title)}</b><span>${esc(x.heading)}: ${esc(x.text)}</span>`)).join("")}</div>`;
  }
  h += `<div class="actions"><button class="btn" id="copy" type="button">Copy my plan</button><button class="btn alt" id="top" type="button">Change my answers</button><span class="ok" id="copied" role="status"></span></div>`;
  $("planbody").innerHTML = h;
  planTxt = planText(p);
  $("biz").className = `biz${a.audience === "owner" ? " on" : ""}`;
  $("copy").onclick = () => copyText(planTxt, $("copied"));
  $("top").onclick = () => openModal();
  staleAI();
}

/* Copy to the clipboard and say how it went in the given status element. */
function copyText(text, status, ok = "Copied.") {
  const done = good => { status.textContent = good ? ok : "Select the text and copy it manually."; };
  try { navigator.clipboard.writeText(text).then(() => done(true), () => done(false)); } catch { done(false); }
}

/* ---------- the AI-written starter plan ---------- */
let aiLive = false, aiText = "", aiKey = "", aiBusy = false, planShown = false;
const answersKey = () => JSON.stringify(answers());
const syncAI = () => { $("aisec").hidden = !(aiLive && planShown); };

function staleAI() {
  const out = $("aiOut");
  if (aiText && aiKey !== answersKey() && !out.querySelector(".stale")) {
    const s = document.createElement("div");
    s.className = "stale";
    s.textContent = "Your answers have changed. Write a new starter plan to match.";
    out.insertBefore(s, out.firstChild);
  }
}

/* Render the AI's plain text safely: "## " lines become headings, "- " lines bullets, the rest paragraphs. Only
   textContent, never HTML, so nothing the model writes can run on the page. */
function showAI(text) {
  const out = $("aiOut");
  out.hidden = false;
  out.textContent = "";
  let ul = null;
  for (let line of text.split("\n")) {
    line = line.replace(/\s+$/, "");
    if (!line.trim()) { ul = null; continue; }
    if (/^##\s+/.test(line)) {
      ul = null;
      const h = document.createElement("h3");
      h.textContent = line.replace(/^##\s+/, "");
      out.appendChild(h);
    } else if (/^[-*]\s+/.test(line)) {
      if (!ul) { ul = document.createElement("ul"); out.appendChild(ul); }
      const li = document.createElement("li");
      li.textContent = line.replace(/^[-*]\s+/, "").replace(/\*\*/g, "");
      ul.appendChild(li);
    } else {
      ul = null;
      const p = document.createElement("p");
      p.textContent = line.replace(/\*\*/g, "");
      out.appendChild(p);
    }
  }
}

const AI_MESSAGES = {
  busy: "Busy right now. Try again in a minute.",
  limit: "That’s all the written plans we can do today. Your plan above has everything you need, and this will be back tomorrow.",
  off: "Written plans are resting right now. Your plan above has everything you need.",
  invalid: "Something didn’t add up with your answers. Change one and try again.",
  refused: "We couldn’t write this one. Your plan above still has everything you need.",
  cut: "That stopped part way. Try again for the full version.",
  error: "Something went wrong. Please try again.",
};
// The server ends a stream that went wrong with a line like [[error:busy]]; never show it, even half-arrived.
const TRAILER = /\n*\[\[error:(\w+)\]\]\s*$/;
const visible = t => t.replace(TRAILER, "").replace(/\n*\[\[?[a-z:]*\]?$/, "");

async function writeAI() {
  if (aiBusy) return;
  aiBusy = true;
  const st = $("aiStatus");
  st.textContent = "Writing…";
  $("aiMake").disabled = true;
  const key = answersKey();
  let text = "", problem = "";
  try {
    const res = await fetch("/api/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: key });
    if (!res.ok || !res.body) {
      const j = await res.json().catch(() => ({}));
      problem = j.error || (res.status === 429 ? "busy" : "error");
    } else {
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += dec.decode(value, { stream: true });
        showAI(visible(text));
      }
      text += dec.decode();
      const m = text.match(TRAILER);
      if (m) { problem = m[1]; text = text.slice(0, m.index); }
    }
  } catch (err) {
    console.warn("Writing the plan failed:", err);
    problem = text ? "cut" : "error";
  }
  if (text.trim()) {
    aiText = text; aiKey = key;
    showAI(text);
    $("aiCopy").hidden = false;
  }
  st.textContent = problem ? (AI_MESSAGES[problem] || AI_MESSAGES.error) : "";
  aiBusy = false;
  $("aiMake").disabled = false;
}
$("aiMake").onclick = writeAI;
$("aiCopy").onclick = () => copyText(aiText, $("aiStatus"));

/* Ask the server whether written plans are on, and for its guess at where the visitor works. Neither blocks
   anything: without an answer the AI section stays hidden and the place stays as it is. */
fetch("/api/plan", { headers: { Accept: "application/json" } })
  .then(r => (r.ok ? r.json() : null))
  .then(s => {
    aiLive = !!(s && s.live);
    syncAI();
    const guess = (s && s.place) || guessFromLanguage();
    if (guess && !placeTouched) { setPlace(guess, false); build(); }
  })
  .catch(() => {
    const guess = guessFromLanguage();
    if (guess && !placeTouched) { setPlace(guess, false); build(); }
  });

document.addEventListener("change", e => {
  const t = e.target;
  if (t.name === "nf") { renderFeed(); return; }
  if (t.name === "world") { renderStories(); return; }
  if (t.name === "sink" && vals("sink").length > MAX_SINKS) t.checked = false;
  if (t.name === "tool" && t.value === "none" && t.checked) {
    document.querySelectorAll('input[name="tool"]').forEach(x => { if (x.value !== "none") x.checked = false; });
  } else if (t.name === "tool" && t.checked) {
    const n = $("tool-none");
    if (n) n.checked = false;
  }
  build();
});

/* ---------- this week in AI ---------- */
function renderIssue() {
  const i = ISSUE.issue;
  $("issueMeta").textContent = `Issue ${i.number} · ${i.dateLabel}`;
  $("issueTitle").textContent = i.headline;
  $("issueIntro").textContent = i.intro;
  $("jargon").innerHTML = `<b>${esc(i.jargon.term)}:</b> ${esc(i.jargon.text)}`;
  $("tryWeek").innerHTML = i.tryThisWeek.map(x => `<li>${esc(x)}</li>`).join("");
  $("issueDate").textContent = longDate(i.date);
}
function renderStories() {
  const w = val("world", "all");
  let n = 0, h = "";
  for (const s of ISSUE.stories) {
    if (w !== "all" && !s.worlds.includes(w)) continue;
    n++;
    h += `<div class="story"><span class="no">${n}</span><h3>${esc(s.title)}<span class="ty">${esc(s.type)}</span></h3><p>${esc(s.story)}</p>`
      + `<div class="so"><b>So what for you:</b> ${esc(s.soWhat)}</div><p class="keep2"><b>Keep in mind:</b> ${esc(s.keepInMind)}</p>`
      + s.links.map(x => ext(x.url, esc(x.text), "src")).join("") + "</div>";
  }
  $("stories").innerHTML = h || '<p class="empty">Nothing for this world this week.</p>';
}
function renderFeed() {
  const f = val("nf", "all");
  $("feed").innerHTML = FEED.items.filter(n => f === "all" || n.tags.includes(f)).map(n =>
    ext(n.url, `<span class="dt">${esc(n.label)}</span><b>${esc(n.title)}</b><span>${esc(n.summary)}</span><em>${esc(n.source)}</em>`, "lk"),
  ).join("");
}
chips("worldf", "world", "radio", ISSUE.worlds, ["all"]);
chips("newsf", "nf", "radio", FEED.filters, ["all"]);
$("feedDate").textContent = longDate(FEED.lastUpdated);
renderIssue();
renderStories();
renderFeed();

/* ---------- the question sheet and the nudge ---------- */
let lastFocus = null;
function openModal(aud) {
  if (aud === "new") { $("aud-person").checked = true; $("exp-never").checked = true; }
  else if (aud) { const r = $(`aud-${aud}`); if (r) r.checked = true; }
  build();
  lastFocus = document.activeElement;
  $("ov").hidden = false;
  document.body.style.overflow = "hidden";
  hideNudge(true);
  $("mclose").focus();
}
function closeModal() {
  $("ov").hidden = true;
  document.body.style.overflow = "";
  if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch { /* the element may have gone; focus stays put */ }
}
function showPlan() {
  build();
  planShown = true;
  $("plan").hidden = false;
  syncAI();
  closeModal();
  setTimeout(() => $("plan").scrollIntoView({ behavior: "smooth" }), 60);
}
$("make").onclick = showPlan;
$("mclose").onclick = closeModal;
$("ov").addEventListener("click", e => { if (e.target === $("ov")) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("ov").hidden) closeModal(); });
document.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => openModal(b.getAttribute("data-open") || undefined)));
// data-go links scroll smoothly; the plan adds one of its own after this runs, so listen on the document.
document.addEventListener("click", e => {
  const a = e.target.closest("[data-go]");
  if (!a) return;
  const t = $(a.getAttribute("data-go"));
  if (t) { e.preventDefault(); t.scrollIntoView({ behavior: "smooth" }); }
});

const nudgeSeen = () => { try { return sessionStorage.getItem("shaiNudge") === "1"; } catch { return false; } };
function hideNudge(remember) {
  $("nudge").hidden = true;
  if (remember) try { sessionStorage.setItem("shaiNudge", "1"); } catch { /* private mode: the nudge may show again */ }
}
function maybeNudge() {
  if (nudgeSeen() || planShown || !$("ov").hidden) return;
  $("nudge").hidden = false;
}
$("nudgeGo").onclick = () => openModal();
$("nudgeNo").onclick = () => hideNudge(true);
setTimeout(maybeNudge, 15000);
const onScroll = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (max > 0 && window.scrollY / max > 0.45) { maybeNudge(); window.removeEventListener("scroll", onScroll); }
};
window.addEventListener("scroll", onScroll, { passive: true });

document.querySelectorAll(".cp").forEach(b => b.addEventListener("click", () => {
  copyText($(b.getAttribute("data-src")).textContent, b.parentNode.querySelector(".ok"));
}));

build();
// Links from the other pages ("Free first step") land on /#get-plan and open the questions.
if (location.hash === "#get-plan") openModal();
