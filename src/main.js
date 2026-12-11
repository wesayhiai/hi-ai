// The home page: the dashboard (version D) with the sentence box that leads to the plan page, the video courses, the
// latest tools, the weekly issue, the reading list, local help, the image slots, the ad slots and the weekly email
// placeholder; and the plan page's script (src/planpage.js) on /plan/. Behaviour follows the prototype (docs/prototype.html); the
// plan itself comes from src/plan/engine.js, and reading the box from src/plan/situation.js. The same script runs
// each local edition (/mallorca/), which the build marks with data-edition on <html> (src/editions.js), and each
// section page (/this-week/…, src/data/pages.json) and each kind of work's page (/for/creative/…, src/work.js), which
// have only some of the parts: everything here does nothing when its part isn't on the page, and a link to a part
// that's elsewhere goes to its page (src/pages.js).
import "./fonts.js";
import { ROLES, PLACES, DEFAULTS, localHelp, placeFor } from "./plan/engine.js";
import { MAX_SITUATION, worldFor, feedFor } from "./plan/situation.js";
import { unfold } from "./unfold.js";
import { turnTo, turnKinds } from "./turn.js";
import { PRO, proList, proCard, proMini, proId } from "./pro.js";
import { deal, adHtml } from "./ads.js";
import { adUrl, imgHtml, mediaHtml, fillSlots, toolIconHtml } from "./images.js";
import { editionFor, editionForPlace, localFirst, placeLabel } from "./editions.js";
import { hrefFor, pageOf, relativeHref } from "./pages.js";
import { WORK, workHref, workTries, kitHtml, roleTools } from "./work.js";
import { forWork, cardImages, videoImages } from "./match.js";
import { mountYourApps, appsHref } from "./yourapps.js";
import { mountPlanPage, planHref, CARRY_KEY, PLAN_PATH } from "./planpage.js";
import { keptWork as deviceWork, keepWork, mountWorkAsk } from "./askwork.js";
import FEED from "./data/feed.json" with { type: "json" };
import PODS from "./data/podcasts.json" with { type: "json" };
import VIDEOS from "./data/videos.json" with { type: "json" };
import TOOLS from "./data/tools.json" with { type: "json" };
import COMMS from "./data/communities.json" with { type: "json" };
import ISSUE from "./data/stories.json" with { type: "json" };
import ADS from "./data/ads.json" with { type: "json" };
import SECTION_IMAGES from "./data/section-images.json" with { type: "json" };

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/* "2026-12-06" to "6 December 2026", without depending on the browser's locale. */
const longDate = iso => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
// The local edition this page is, or null on the main site.
const ED = editionFor(document.documentElement.dataset.edition);
// Where a part of the site is, from this page (src/pages.js). A preview build (PREVIEW_LINKS=1, vite.config.js)
// makes the address relative, since the artifact viewer can't follow links from the site's root.
// A kind of work's page is two folders down (for/creative).
const DEPTH = (ED ? 1 : 0) + (document.documentElement.dataset.page?.split("/").length ?? 0);
const fromHere = href => (href && __RELATIVE_LINKS__ ? relativeHref(href, DEPTH) : href);
const siteHref = id => fromHere(hrefFor(id, ED?.key));
/* A link to a part of the site, as attributes: on this page it scrolls there (data-go); anywhere else it goes to the
   page that part is on (src/pages.js). */
function goAttrs(id) {
  return $(id) ? `href="#${esc(id)}" data-go="${esc(id)}"` : `href="${esc(siteHref(id) ?? `#${id}`)}"`;
}
/* The same for links put on the page from elsewhere (the ads link to sections): any whose part isn't on this page
   goes to the page it's on instead. */
function pointLinks(root = document) {
  for (const a of root.querySelectorAll("a[data-go]")) {
    const href = $(a.dataset.go) ? null : siteHref(a.dataset.go);
    if (href) { a.setAttribute("href", href); a.removeAttribute("data-go"); }
  }
}
const ext = (url, inner, cls = "") => `<a${cls ? ` class="${cls}"` : ""} href="${esc(url)}" target="_blank" rel="noopener noreferrer">${inner}</a>`;
/* How wide each kind of image slot shows, for srcset. The rail appears from 1100px. */
const SIZES = {
  half: "(min-width: 1100px) 420px, (min-width: 600px) 50vw, 100vw",
  thumb: "88px",
  role: "(min-width: 1100px) 240px, 28vw",
  kit: "(min-width: 1000px) 280px, (min-width: 600px) 45vw, 1px",
  dnews: "(min-width: 1000px) 420px, (min-width: 700px) 45vw, 90vw",
  vcard: "(min-width: 1100px) 360px, (min-width: 700px) 45vw, 92vw",
  vbasic: "(min-width: 1100px) 340px, (min-width: 700px) 42vw, 92vw",
  dwatch: "64px",
};
/* Placeholder tints for story pictures, in turn, while a story has no photo. */
const STORY_TONES = ["sun", "blue", "human"];

/* Fill a row of pill choices (radio or checkbox). Values are option keys; defs are ticked to start. Nothing when the
   row isn't on this page. */
function chips(id, name, type, opts, defs) {
  if (!$(id)) return;
  $(id).innerHTML = Object.entries(opts).map(([k, text]) =>
    `<label><input type="${type}" name="${name}" id="${name}-${k}" value="${esc(k)}"${defs.includes(k) ? " checked" : ""}><span>${esc(text)}</span></label>`,
  ).join("");
}
const vals = name => Array.from(document.querySelectorAll(`input[name="${name}"]:checked`), e => e.value);
const val = (name, d) => vals(name)[0] ?? d;

/* ---------- the dashboard (version D) ---------- */
// Under the step card: READ (this week's stories, a carousel), LISTEN (podcasts), WATCH (the video courses) and TRY
// (one prompt at a time). Each is a short version of a section further down, filled from the same data, and links to
// it. Every list sits in a box of fixed size (src/styles.css), so nothing moves when it fills. Without the dashboard
// (#dash) all of this does nothing.
const DASH = $("dash");
const PLAY = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
/* One row in LISTEN or WATCH: an icon, a bold line and a quiet line, linking out. main and sub are HTML. */
function dRow(url, icon, main, sub) {
  return `<li>${ext(url, `<span class="dic" aria-hidden="true">${icon}</span><span class="dtx"><b>${main}</b><span class="dsub">${sub}</span></span><span class="vh">, opens in a new tab</span>`, "drow")}</li>`;
}
/* A course's thumbnail for its WATCH row, with a small play mark on it (or its fallback photo, src/match.js). The
   row's words name the course, so the picture is decoration here: empty alt, no credit. */
function dThumb(c) {
  const im = videoImages(c, ROLES)[0];
  return `${im ? imgHtml({ ...im, alt: "", credit: undefined }, SIZES.dwatch) : ""}<span class="vplay">${PLAY}</span>`;
}
/* WATCH: the basics and a course per assistant, in the order of the videos section (basics last for weekly users). */
function renderDVids(exp = "") {
  if (!DASH) return;
  const row = (c, basic = false) => dRow(c.url, dThumb(c),
    `${esc(basic ? c.label : c.assistant)} <span class="dby">from ${esc(c.by)}</span>`, `${esc(c.title)} · ${esc(c.length)}`);
  const courses = VIDEOS.courses.map(c => row(c)), basics = row(VIDEOS.basics, true);
  $("dVids").innerHTML = (exp === "weekly" ? [...courses, basics] : [basics, ...courses]).join("");
}
/* LISTEN: the three newest episodes. */
function renderDPods() {
  if (!DASH) return;
  $("dPods").innerHTML = PODS.items.slice(0, 3).map(p => dRow(p.url, HEADPHONES, esc(p.title), `${esc(p.minutes)} min · ${esc(p.show)}`)).join("");
}
/* READ: every story this week, nearby ones first on an edition, then the ones for your work and your world, newest
   first (src/match.js; nothing hidden). Each card says what it means for you and links its source; "All this week's
   stories" goes to the full ones. */
function renderDNews(w = "all") {
  if (!DASH) return;
  const list = localFirst(forWork(ISSUE.stories, tRole, w), ED?.near);
  const track = $("dNews");
  track.innerHTML = list.map(dnCard).join("");
  track.scrollLeft = 0;
}
/* One story as a small card: its photo, what kind of story, where from, what it means for you and its source. */
function dnCard(s, i) {
  const where = placeLabel(s.places), l = s.links[0];
  return `<article class="dn">${mediaHtml(cardImages(s, ROLES), { tone: STORY_TONES[i % 3], sizes: SIZES.dnews })}<p class="tys"><span class="ty">${esc(s.type)}</span>${where ? `<span class="where">${esc(where)}</span>` : ""}${s.date ? `<span class="when">${esc(shortDate(s.date))}</span>` : ""}</p>`
    + `<h3>${esc(s.title)}</h3><p class="dso"><b>So what for you:</b> ${esc(s.soWhat)}</p>`
    + (l ? ext(l.url, `${esc(l.text)}<span class="vh">, opens in a new tab</span>`, "src") : "") + `</article>`;
}
/* The width of one story card plus the gap: how far the carousel moves each time. */
function dNewsStep() {
  const track = $("dNews"), card = track.firstElementChild;
  return card ? card.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0) : track.clientWidth;
}
/* READ moves through the stories on its own, one card every few seconds, and back to the first after the last. It
   waits while the pointer or keyboard focus is on it, while it is off screen or the tab is hidden, and stops for good
   once someone swipes, scrolls or clicks it themselves. Anyone who asks for reduced motion gets no movement. */
const DNEWS_EVERY = 6000;
function autoDNews() {
  const track = $("dNews"), tile = track.closest(".dread");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let held = false, seen = false, stopped = false, timer = 0;
  const go = () => {
    clearTimeout(timer);
    if (stopped || held || !seen || document.hidden) return;
    timer = setTimeout(() => {
      if (stopped || held || !seen || document.hidden) return;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      track.scrollTo({ left: atEnd ? 0 : track.scrollLeft + dNewsStep(), behavior: "smooth" });
      go();
    }, DNEWS_EVERY);
  };
  const hold = on => () => { held = on; go(); };
  const stop = () => { stopped = true; clearTimeout(timer); };
  tile.addEventListener("pointerenter", hold(true));
  tile.addEventListener("pointerleave", () => { if (!tile.contains(document.activeElement)) hold(false)(); });
  tile.addEventListener("focusin", hold(true));
  tile.addEventListener("focusout", e => { if (!tile.contains(e.relatedTarget)) hold(false)(); });
  ["pointerdown", "wheel", "touchstart", "keydown"].forEach(t => track.addEventListener(t, stop, { passive: true }));
  document.addEventListener("visibilitychange", go);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { threshold: 0.5 }).observe(track);
}
/* TRY: the three prompts from "Try it", one at a time in the same space ("Another one"), with a Copy button. */
let dTryAt = 0;
function showDTry(i) {
  dTryAt = i;
  $("dPrompts").querySelectorAll(".dp").forEach((p, j) => { p.classList.toggle("on", j === i); p.inert = j !== i; });
  $("dCopied").textContent = "";
}
/* The three prompts from "Try it" (on the home page, a template of them), as { title, prompt, keep }. */
const TRIES = [...($("tryTpl")?.content ?? document).querySelectorAll(".tp")].map(t => ({
  title: t.querySelector("h3").textContent, prompt: t.querySelector(".pr").textContent,
  keep: t.querySelector(".keep").textContent.replace(/^Stays yours:\s*/, ""),
}));
/* Fill TRY: the prompts for the picked kind of work first (src/work.js), then the three for anyone. */
function renderDTry(role = "") {
  if (!DASH) return;
  $("dPrompts").innerHTML = [...workTries(role), ...TRIES].map(t => `<div class="dp"><h3>${esc(t.title)}</h3>`
    + `<p class="dpr">${esc(t.prompt)}</p><p class="dkeep"><b>Stays yours:</b> ${esc(t.keep)}</p></div>`).join("");
  showDTry(0);
}
if (DASH) {
  renderDTry();
  $("dAnother").addEventListener("click", () => showDTry((dTryAt + 1) % $("dPrompts").children.length));
  $("dCopy").addEventListener("click", () => copyText($("dPrompts").querySelector(".dp.on .dpr").textContent, $("dCopied")));
  autoDNews();
}

/* ---------- from zero to confident, on video ---------- */
// Free courses from the company that makes each assistant (src/data/videos.json). "AI so far" sets the note, and
// puts the basics first for anyone new and last for anyone who uses AI most weeks. Links open YouTube; nothing from
// YouTube loads on this page: each card's thumbnail is saved on the site (scripts/video-thumbs.mjs).
const LEARN_NOTE = {
  "": "New to AI? Start with the basics. Already using it? Go to the course for your assistant.",
  never: "Starting from zero is fine. Begin with the basics, then the short course for whichever assistant you try.",
  dabbled: "You’ve tried it. Pick the assistant you use and work through its course.",
  weekly: "You use it most weeks, so skip the basics. Go straight to the course for your assistant.",
};
/* One course as a card: its thumbnail (a link to the playlist, with a play mark and the short length), then what it
   is. The thumbnail link is left out of the tab order, as the "Watch on YouTube" button goes to the same place. */
function vidCard(c, basic = false) {
  const pic = mediaHtml(videoImages(c, ROLES), { tone: "human", sizes: basic ? SIZES.vbasic : SIZES.vcard });
  return `<article class="vc${basic ? " basic" : ""}">
    <a class="vthumb" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer" tabindex="-1">${pic}<span class="vplay" aria-hidden="true">${PLAY}</span>${c.time ? `<span class="vtime">${esc(c.time)}</span>` : ""}<span class="vh">, ${esc(c.title)} on YouTube, opens in a new tab</span></a>
    <div class="vbody">
    <p class="vby"><b>${esc(basic ? c.label : c.assistant)}</b> <span>from ${esc(c.by)}</span></p>
    <h3>${esc(c.title)}</h3>
    <p class="vlen">${esc(c.length)}</p>
    <p class="vwhat">${esc(c.what)}</p>
    <p class="keep2"><b>Keep in mind:</b> ${esc(c.keepInMind)}</p>
    ${ext(c.url, `Watch on YouTube<span class="vh">: ${esc(c.title)}, opens in a new tab</span>`, "btn sm")}
    </div>
  </article>`;
}
function renderVideos(exp = "") {
  if ($("videos")) {
    const basics = vidCard(VIDEOS.basics, true), courses = VIDEOS.courses.map(c => vidCard(c)).join("");
    $("videos").innerHTML = exp === "weekly" ? courses + basics : basics + courses;
    $("learnNote").textContent = LEARN_NOTE[exp] ?? LEARN_NOTE[""];
  }
  renderDVids(exp);
}
if ($("vidDate")) $("vidDate").textContent = longDate(VIDEOS.checked);
renderVideos();

/* ---------- long lists ---------- */
/* This week's stories, the podcasts and the reading list show their first few items, with a "Show all" button under
   them, so the page stays short and the story of the page reads on. Everything is in the page all along (only
   hidden), and the button opens the rest. The button's space is in the HTML from the start, so nothing jumps when
   the lists arrive. key: the list's id; its button is key + "More". */
// Phones show fewer stories: each one is a tall card there.
const CLIP = { stories: matchMedia("(max-width: 640px)").matches ? 3 : 5, pods: 4, feed: 4, proList: 8 };
const CLIP_LABEL = { stories: n => `Show all ${n} stories`, pods: n => `Show all ${n} episodes`, feed: () => "Show the full list", proList: n => `Show all ${n}` };
const clipOpen = new Set();
function clip(key) {
  const list = $(key), btn = $(`${key}More`);
  if (!list) return;
  const items = [...list.children].filter(el => el.matches("article, a"));
  const open = clipOpen.has(key);
  items.forEach((el, i) => { el.hidden = !open && i >= CLIP[key]; });
  btn.hidden = open || items.length <= CLIP[key];
  btn.textContent = CLIP_LABEL[key](items.length);
}
/* "Show all": open the rest of the list and move focus to the first item it revealed (its heading, or the link
   itself in the reading list), so keyboard and screen reader users land on the new items. */
for (const key of Object.keys(CLIP)) {
  $(`${key}More`)?.addEventListener("click", () => {
    const first = [...$(key).children].find(el => el.hidden);
    clipOpen.add(key);
    clip(key);
    const target = first?.matches("a") ? first : first?.querySelector("h3");
    if (!target) return;
    if (!target.matches("a")) target.tabIndex = -1;
    target.focus();
  });
}

/* ---------- I'm a pro: keep me in the know ---------- */
/* One "Did you know" per AI release in the apps each kind of work uses (src/data/pro.json, src/pro.js), newest first.
   On the pro page, chips pick a kind of work (the one kept for this visit to start, else every kind) and the list
   shows eight, then "Show all". A link to one item (#pro-<id>, from the dashboard) shows every kind and the whole
   list, so it's always there to land on. On the dashboard, the tile shows six, the picked kind of work's first, each
   going to its card on the pro page. A kind of work's page has its own items, made at build time (scripts/pages.mjs). */
/* The kind of work for this visit ("" for none): one picked earlier in the visit or a work page opened (sessionStorage),
   else the one this device keeps from an earlier visit (src/askwork.js). */
const keptWork = () => {
  try { const k = sessionStorage.getItem("hiaiWork"); if (k && Object.hasOwn(WORK, k)) return k; } catch { /* private mode: try the device's */ }
  const d = deviceWork();
  return d && Object.hasOwn(WORK, d) ? d : "";
};
function renderProList() {
  const f = val("pf", "all");
  $("proList").innerHTML = proList().filter(i => f === "all" || i.roles.includes(f)).map(i => proCard(i)).join("");
  clip("proList");
}
if ($("proList")) {
  const aimed = PRO.items.some(i => `#${proId(i)}` === location.hash);
  if (aimed) clipOpen.add("proList");
  chips("prof", "pf", "radio", { all: "Every kind of work", ...Object.fromEntries(Object.entries(WORK).map(([k, w]) => [k, w.chip])) }, [aimed ? "all" : keptWork() || "all"]);
  $("prof").addEventListener("change", () => { clipOpen.delete("proList"); renderProList(); });
  $("proDate").textContent = longDate(PRO.checked);
  renderProList();
}
/* The dashboard's tile, for role ("" for none): its items first, then the rest, newest first within each. */
function renderDPro(role = "") {
  if (!$("dPro")) return;
  $("dPro").innerHTML = proList(role).slice(0, 6).map(i => proMini(i, $(proId(i)) ? `#${proId(i)}` : siteHref(proId(i)))).join("");
  $("dProFor").textContent = role ? `${WORK[role].chip} first, then every other kind of work.` : "What’s new inside the apps you work in, from the makers’ own notes.";
}
renderDPro(keptWork());

/* ---------- communities ---------- */
/* Communities (communities.json): groups, meetups and learning networks that already exist. We link to them, we
   don't run them. They follow the visitor's place: groups there first, then online ones, then the rest, so nothing
   is hidden. The spotlight (this week's pick, which the weekly email features too) leads across the column. No logos
   (they aren't ours): an icon for the kind of group. */
const COMM_NEAR = { uk: ["uk", "eu"], es: ["es", "pm", "eu"], pm: ["pm", "es", "eu"], fr: ["fr", "eu"], us: ["us"], eu: ["eu"], other: [] };
const COMM_ICON = {
  meetup: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5M10.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/>',
  union: '<path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V11M10 10V5a1.5 1.5 0 0 1 3 0v5M13 10V6a1.5 1.5 0 0 1 3 0v6c0 4-2.5 7-6 7s-6-2-6-6v-2a1.5 1.5 0 0 1 3 0"/>',
  professional: '<circle cx="12" cy="9" r="5"/><path d="M8.5 13 7 21l5-2.5 5 2.5-1.5-8"/>',
  library: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
  public: '<path d="M3 10 12 4l9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/>',
  business: '<path d="M4 9h16l-1-4H5zM5 9v11h14V9M9.5 20v-5h5v5"/>',
  online: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9S14.5 18.4 12 21c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3"/>',
  trade: '<path d="M14.5 6.5a4 4 0 0 0-5.2 5.2L4 17l3 3 5.3-5.3a4 4 0 0 0 5.2-5.2l-2.6 2.6-2.4-.6-.6-2.4z"/>',
};
const commIcon = k => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${COMM_ICON[k] || COMM_ICON.online}</g></svg>`;
/** "2026-11-27" → "27 Nov 2026"; a month-only date ("2026-11", when the source gives no day) → "Nov 2026". */
const shortDate = iso => { const [y, m, d] = iso.split("-").map(Number); return `${d ? `${d} ` : ""}${MONTHS[m - 1].slice(0, 3)} ${y}`; };
function commCard(c, i, lead) {
  const where = placeLabel(c.places) || "Online";
  const name = c.lang ? `<span lang="${esc(c.lang)}">${esc(c.name)}</span>` : esc(c.name);
  return `<article class="comm${lead ? " lead" : ""}"><span class="podic t${i % 2 ? "hi" : "ai"}" aria-hidden="true">${commIcon(c.kind)}</span><div class="podb">`
    + (lead ? `<p class="pill">Spotlight this week</p>` : "")
    + `<p class="podk">${esc(COMMS.kinds[c.kind])} · ${esc(where)} · ${esc(c.cost)}</p>`
    + `<h3>${name}</h3>${c.gloss ? `<p class="gloss">${esc(c.gloss)}</p>` : ""}<p class="podshow">Run by <b>${esc(c.by)}</b></p>`
    + `<p>${esc(c.what)}</p>`
    + `<div class="so"><b>Why we like it:</b> ${esc(c.why)}</div><p class="keep2"><b>Keep in mind:</b> ${esc(c.keepInMind)}</p>`
    + `<div class="commfoot">${ext(c.url, `Visit <span class="on">${esc(c.where)}</span>`, "btn sm")}<span class="chk">Checked ${esc(shortDate(c.checked))}</span></div>`
    + `</div></article>`;
}
/* The spotlight and the next few cards show; the rest wait behind "Show all", so a long list doesn't push the page
   down. Groups marked askFirst (volunteer-run ones we haven't heard back from) show in previews only: the build hides
   them on the live site (vite.config.js) until the flag is taken off. */
const COMM_FIRST = 3;
let commOpen = false;
function renderComms() {
  if (!$("commg")) return;
  const items = COMMS.items.filter(c => !c.askFirst || __SHOW_ASK_FIRST__);
  const spotId = COMMS.spotlight[ED?.key || "main"];
  const spot = items.find(c => c.id === spotId);
  const rest = localFirst(items.filter(c => c !== spot), COMM_NEAR[place] || []);
  $("commg").innerHTML = (spot ? commCard(spot, 0, true) : "")
    + rest.map((c, i) => commCard(c, i + 1, false).replace("<article", i >= COMM_FIRST && !commOpen ? "<article hidden" : "<article")).join("");
  const more = $("commMore");
  more.hidden = commOpen || rest.length <= COMM_FIRST;
  more.textContent = `Show all ${items.length} groups`;
  $("commNote").textContent = place === "other" ? "Groups from several countries, and online ones open to anyone." : `Groups for ${PLACES[place]} first, then online ones, then the rest.`;
  $("commDate").textContent = longDate(COMMS.lastChecked);
}

/* ---------- where you work ---------- */
// An edition starts on its own place, and a guess from the visitor's location never moves it: someone reading the
// Mallorca edition from London still wants Mallorca's help. They can change it themselves.
let place = ED ? ED.place : DEFAULTS.place;
let placeTouched = false;

function renderLocal() {
  if (!$("localOut")) return;
  const d = localHelp(place);
  let h = d.note ? `<p class="lnote">${esc(d.note)}</p>` : "";
  h += `<div class="lgrid">${d.groups.map(g => `<div class="mcard grp"><div class="body"><h3>${esc(g.heading)}</h3><div class="links">`
    + g.links.map(x => ext(x.url, `<b>${esc(x.title)}</b><span>${esc(x.text)}</span>`)).join("") + "</div></div></div>").join("")}</div>`;
  if (d.euNote) h += `<p class="lnote">${esc(d.euNote)}</p>`;
  $("localOut").innerHTML = h;
}
/* The Your apps page's and the plan page's place follow the same guess until the visitor picks one there
   (src/yourapps.js, src/planpage.js). */
let appsPlace = () => {};
let planPage = null;
/* Change the place everywhere it shows. byVisitor: they picked it, so a later guess never overrides it. */
function setPlace(v, byVisitor) {
  if (!Object.hasOwn(PLACES, v)) return;
  if (byVisitor) placeTouched = true;
  place = v;
  // "I work in" under Help near you: buttons written into the page (index.html), one per place in local.json.
  const chip = document.querySelector(`#loc2 input[value="${v}"]`);
  if (chip) chip.checked = true;
  renderLocal();
  renderComms();
  appsPlace(v);
  planPage?.setPlace(v);
}
$("loc2")?.addEventListener("change", e => { if (e.target.name === "loc2") setPlace(e.target.value, true); });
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

/* Copy to the clipboard and say how it went in the given status element. */
function copyText(text, status, ok = "Copied.") {
  const done = good => { status.textContent = good ? ok : "Select the text and copy it manually."; };
  try { navigator.clipboard.writeText(text).then(() => done(true), () => done(false)); } catch { done(false); }
}

/* Ask the server whether the plan assistant is on, and for its guess at where the visitor works. Neither blocks
   anything: without an answer the plan page shows the plan from the answers alone and the place stays as it is.
   /api/status, not /api/assist: it has its own limit, so browsing pages never uses up the visitor's plan requests. */
fetch("/api/status", { headers: { Accept: "application/json" } })
  .then(r => (r.ok ? r.json() : null))
  .then(s => {
    planPage?.setLive(!!(s && s.live));
    const guess = (s && s.place) || guessFromLanguage();
    if (guess && !placeTouched && !ED) setPlace(guess, false);
    if (s && s.place) offerEdition(s.place);
  })
  .catch(() => {
    planPage?.setLive(false);
    const guess = guessFromLanguage();
    if (guess && !placeTouched && !ED) setPlace(guess, false);
  });

document.addEventListener("change", e => {
  const t = e.target;
  if (t.name === "nf") renderFeed();
  else if (t.name === "world") renderStories();
});

/* ---------- this week in AI ---------- */
function renderIssue() {
  if (!$("issueMeta")) return;
  const i = ISSUE.issue;
  $("issueMeta").textContent = `Issue ${i.number} · ${i.dateLabel}`;
  $("issueTitle").textContent = i.headline;
  $("issueIntro").textContent = i.intro;
  $("jargon").innerHTML = `<b>${esc(i.jargon.term)}:</b> ${esc(i.jargon.text)}`;
  $("tryWeek").innerHTML = i.tryThisWeek.map(x => `<li>${esc(x)}</li>`).join("");
  $("issueDate").textContent = longDate(i.date);
}
/* The stories as cards, each with an image slot (stories.json "images", else its kind of work's photo: cardImages()
   in src/match.js). The first one leads, across the column; placeholder tints take turns for a card that still has
   no photo. A story tagged with places says where it's from, and on an edition the ones from nearby go first
   (src/editions.js). */
// The world the page is tailored to: the "Pick your world" chips where This week is on the page, else this (the
// dashboard's READ carousel, set by tailor()).
// The kind of work the page is tailored to (a key of work.json, "" for none): its own stories, reading and tools come
// first everywhere. One kept from earlier in the visit (or this page's own) counts from the first render, so lists
// don't reorder once the page has drawn them.
let tRole = (() => {
  const k = document.documentElement.dataset.kind;
  return k && Object.hasOwn(WORK, k) ? k : keptWork();
})();
let world = tRole ? WORK[tRole].world : "all";
function renderStories() {
  const w = $("worldf") ? val("world", "all") : world;
  renderDNews(w);
  if (!$("stories")) return;
  const list = localFirst(forWork(ISSUE.stories, tRole, w), ED?.near).filter(s => w === "all" || s.worlds.includes(w) || s.roles?.includes(tRole));
  $("stories").innerHTML = list.map((s, i) => {
    const where = placeLabel(s.places);
    return `<article class="mcard story${i === 0 ? " lead" : ""}">${mediaHtml(cardImages(s, ROLES), { tone: STORY_TONES[i % 3], sizes: SIZES.half })}`
    + `<div class="body"><span class="tys"><span class="ty">${esc(s.type)}</span>${where ? `<span class="where">${esc(where)}</span>` : ""}${s.date ? `<span class="when">${esc(shortDate(s.date))}</span>` : ""}</span><h3>${esc(s.title)}</h3><p>${esc(s.story)}</p>`
    + `<div class="so"><b>So what for you:</b> ${esc(s.soWhat)}</div><p class="keep2"><b>Keep in mind:</b> ${esc(s.keepInMind)}</p>`
    + `<p class="srcs">${s.links.map(x => ext(x.url, esc(x.text), "src")).join("")}</p></div></article>`;
  }).join("") || '<p class="empty">Nothing for this world this week.</p>';
  clip("stories");
}
/* The reading list as compact cards with a square thumbnail (feed.json "images", else its kind of work's photo), tinted
   by topic. Each source line already says where it's from; on an edition, nearby items go first. */
const FEED_TONES = { design: "sun", business: "human", skills: "blue" };
function renderFeed() {
  if (!$("feed")) return;
  const f = val("nf", "all");
  $("feed").innerHTML = localFirst(forWork(FEED.items, tRole), ED?.near).filter(n => f === "all" || n.tags.includes(f) || n.roles?.includes(tRole)).map(n =>
    ext(n.url, `<span class="txt"><span class="dt">${esc(n.label)}</span><b>${esc(n.title)}</b><span class="gist">${esc(n.summary)}</span><em>${esc(n.source)}</em></span>`
      + mediaHtml(cardImages(n, ROLES), { ratio: "1x1", tone: FEED_TONES[n.tags[0]] || "blue", sizes: SIZES.thumb, cls: "thumb" }), "lk"),
  ).join("");
  clip("feed");
}
/* Podcasts (podcasts.json): free episodes on keeping your skills while you use AI, newest first. No cover art (it
   isn't ours to use): a headphones tile instead. Each card has its "So what for you" and "Keep in mind", like the
   stories, and one link to the episode on the publisher's site or Apple Podcasts. */
const HEADPHONES = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M4 15v-3a8 8 0 0 1 16 0v3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><rect x="3" y="14" width="5" height="7" rx="2" fill="currentColor"/><rect x="16" y="14" width="5" height="7" rx="2" fill="currentColor"/></svg>';
function renderPods() {
  renderDPods();
  if (!$("pods")) return;
  $("pods").innerHTML = PODS.items.map((p, i) =>
    `<article class="pod"><span class="podic t${i % 2 ? "hi" : "ai"}" aria-hidden="true">${HEADPHONES}</span><div class="podb">`
    + `<p class="podk">Podcast · ${esc(p.minutes)} min · ${esc(p.label)}</p><p class="podshow"><b>${esc(p.show)}</b> · ${esc(p.by)}</p>`
    + `<h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p>`
    + `<div class="so"><b>So what for you:</b> ${esc(p.soWhat)}</div><p class="keep2"><b>Keep in mind:</b> ${esc(p.keepInMind)}</p>`
    + ext(p.url, `Listen free <span class="on">on ${esc(p.where)}</span>`, "btn sm") + `</div></article>`).join("");
  $("podDate").textContent = longDate(PODS.lastUpdated);
  clip("pods");
}
renderPods();

/* ---------- latest tools, reviewed ---------- */
/* The tools people use most (src/data/tools.json), in alphabetical order with no favourite: what's new, the price,
   what it's good for and what to watch, what stays yours, our take and one independent review, each linked. Nothing
   is sponsored and no link is an affiliate link (tests/tools.test.mjs checks the links). The dashboard's TOOLS strip
   has a small card per tool that jumps to its review. */
// review-<slug>, not tool-<slug>: the question sheet's tool checkboxes already have those ids.
const toolId = t => `review-${t.slug}`;
const siteOf = url => new URL(url).hostname.replace(/^www\./, "");
const bullets = items => `<ul>${items.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
function toolCard(t, withId = true) {
  const r = t.review;
  return `<article class="tc"${withId ? ` id="${toolId(t)}"` : ""}>
    <h4>${toolIconHtml(t.slug, 32)}<span>${esc(t.name)} <span class="dby">from ${esc(t.by)}</span></span></h4>
    <p class="tnew"><b>New:</b> ${esc(t.latest.what)}. ${ext(t.latest.url, `Announced ${esc(shortDate(t.latest.date))}<span class="vh"> by ${esc(t.by)}, opens in a new tab</span>`, "src")}</p>
    <dl class="tprice"><div><dt>Free</dt><dd>${esc(t.price.free)}</dd></div><div><dt>Paid from</dt><dd>${esc(t.price.paid)}</dd></div></dl>
    <p class="tps">${ext(t.price.url, `Prices on ${esc(siteOf(t.price.url))}<span class="vh">, opens in a new tab</span>`, "src")}, as shown in ${esc(t.price.shown)}</p>
    <div class="tcols"><div><p class="th">Good for</p>${bullets(t.goodFor)}</div><div><p class="th">Watch for</p>${bullets(t.watchFor)}</div></div>
    <p class="keep2"><b>Stays yours:</b> ${esc(t.staysYours)}</p>
    <div class="so"><b>Our take:</b> ${esc(t.ourTake)}</div>
    <div class="trev"><p class="th">Independent review</p><p class="trm"><b>${esc(r.outlet)}</b>${r.rating ? ` · ${esc(r.rating)}` : ""} · ${esc(shortDate(r.date))}</p>`
    + `<p>${esc(r.gist)}</p>${ext(r.url, `Read the review<span class="vh"> of ${esc(t.name)}</span> on ${esc(r.outlet)}<span class="vh">, opens in a new tab</span>`, "src")}</div>
  </article>`;
}
// The assistants anyone can use (tools.json entries with no "roles"), and the groups of tools made for each kind of
// work, in the chips' order: a tool made for two kinds of work shows in both, with its id (the review's address) on
// the first. The picked kind of work's group comes first, before the assistants.
const GENERAL = TOOLS.tools.filter(t => !t.roles?.length);
function toolGroups(role) {
  const kinds = Object.keys(WORK).filter(k => roleTools(k).length);
  const groups = kinds.map(k => ({ key: k, title: `For ${WORK[k].chip.toLowerCase()}`, tools: roleTools(k) }));
  const all = { key: "", title: "The assistants anyone can use", tools: GENERAL };
  const mine = groups.find(g => g.key === role);
  return mine ? [mine, all, ...groups.filter(g => g !== mine)] : [all, ...groups];
}
function renderTools() {
  if ($("toolsList")) {
    const seen = new Set();
    $("toolsList").innerHTML = toolGroups(tRole).map(g => `<div class="tgroup"><div class="tgh"><h3>${esc(g.title)}</h3>`
      + (g.key ? `<a href="${esc(fromHere(workHref(g.key, ED?.key)))}">Everything for ${esc(WORK[g.key].chip.toLowerCase())}</a>` : "") + `</div>`
      + `<div class="tgrid">${g.tools.map(t => toolCard(t, !seen.has(t.slug) && seen.add(t.slug))).join("")}</div></div>`).join("");
    $("toolsDate").textContent = longDate(TOOLS.checked);
  }
  // The dashboard's strip: six, the picked kind of work's own first, then the assistants.
  if (DASH) $("dTools").innerHTML = [...(tRole ? roleTools(tRole) : []), ...GENERAL].slice(0, 6).map(t => `<a class="tm" ${goAttrs(toolId(t))}>`
    + `<span class="tmh">${toolIconHtml(t.slug, 24)}<b>${esc(t.name)}</b></span><span class="tmby">${esc(t.by)}</span><span class="tmnew">${esc(t.latest.what)}</span><span class="tmp">${esc(t.price.short)}</span></a>`).join("");
}
renderTools();
// "Show all" opens the rest of the list and moves focus to the first group it revealed.
$("commMore")?.addEventListener("click", () => {
  const shown = $("commg").children.length - $("commg").querySelectorAll("article[hidden]").length;
  commOpen = true;
  renderComms();
  const h = $("commg").children[shown]?.querySelector("h3");
  if (h) { h.tabIndex = -1; h.focus(); }
});
chips("worldf", "world", "radio", ISSUE.worlds, ["all"]);
chips("newsf", "nf", "radio", FEED.filters, ["all"]);
if ($("feedDate")) $("feedDate").textContent = longDate(FEED.lastUpdated);
renderIssue();
renderStories();
renderFeed();

/* ---------- the sentence box ---------- */
// The home page's card: "Get a free plan to support your skills with AI", a sentence about your work. Next carries the
// sentence to the plan page (src/planpage.js, CARRY_KEY in sessionStorage, never the address), which reads it with the
// word list there, asks the rest with buttons and makes the plan.
const sit = $("sit");

/* The character count shows only near the limit; its space is kept, so nothing moves. */
function updateCount() {
  if (!sit) return;
  const n = sit.value.length;
  $("sitCount").textContent = n >= MAX_SITUATION - 100 ? `${n} / ${MAX_SITUATION}` : "";
}
/* Take the visitor to the box: a link to /#ask lands here. */
function focusAsk() {
  if (!$("ask")) { location.href = siteHref("ask"); return; }
  $("ask").scrollIntoView({ behavior: "smooth", block: "center" });
  sit.focus({ preventScroll: true });
}
/* Next: keep the sentence for this visit and open the plan page. */
function askSituation(e) {
  e.preventDefault();
  const text = sit.value.trim();
  if (!text) {
    $("askStatus").textContent = "Tell us a little about your work first.";
    sit.focus();
    return;
  }
  try { sessionStorage.setItem(CARRY_KEY, text.slice(0, MAX_SITUATION)); } catch { /* private mode: the plan page starts empty */ }
  location.href = fromHere(planHref(ED?.key));
}
if (sit) {
  $("ask").addEventListener("submit", askSituation);
  sit.addEventListener("input", () => { updateCount(); $("askStatus").textContent = ""; });
  // Enter sends, as in a chat; Shift+Enter starts a new line. Not while an input method is still composing a word.
  sit.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("ask").requestSubmit(); }
  });
}

/* The broad world for some answers: the kind of work's own (work.json "world"), unless they're starting out or run
   the business, which have worlds of their own; no kind of work falls back to worldFor(). One answer for the home
   page and the work pages. */
const worldOf = a => (a.audience === "early" || a.audience === "owner" || !Object.hasOwn(WORK, a.role) ? worldFor(a) : WORK[a.role].world);

/* Pick the "This week" world and the reading-list filter that fit this plan, wherever they are on this page. */
function tailor(a) {
  const was = tRole;
  tRole = Object.hasOwn(WORK, a.role) ? a.role : "";
  world = worldOf(a);
  if (tRole !== was) renderTools();
  const w = $(`world-${world}`);
  if (w) w.checked = true;
  renderStories();
  const f = $(`nf-${feedFor(a)}`);
  if (f) { f.checked = true; renderFeed(); }
}

/* ---------- your kind of work ---------- */
// Under the headline, the kinds of work (8 Dec 2026, the owner: "have the industries under the headline, instead of
// the subcopy, when clicked the content is tailored to that profession, broadly for now"). Picking one puts what fits
// that work first: this week's stories for its world, two prompts for it in TRY, the reading list's filter, and the
// plan's kind of work. Picking it again goes back to everyone. The choice lasts the visit (sessionStorage), so the
// section pages follow it too, and since 11 Dec 2026 a pick here or in the "What's your work?" pop-up also stays on
// this device (src/askwork.js), so the next visit starts tailored. Nothing is sent anywhere.
// A pick also opens a quick start under the chips (#kit, src/work.js), the owner the same day: "something that quickly
// adds value… just need an industry and there is an industry specific page". It opens only on a click, never on
// arrival with a choice kept from earlier, so nothing under the headline moves while the page loads: then the line under
// the pills offers "Quick start" (and "Change", which opens the pop-up again).
const WORK_KEY = "hiaiWork";
const WORK_HINT = "Pick yours for a quick start, and the page puts what fits your work first.";
let work = "";
/* Show which kind of work is picked (the pressed chip, the line under them, TRY's prompts) and keep it for the visit.
   role: a key of roles.json; "other" or anything unknown means none. open: someone just picked it, so open the quick
   start. */
function showWork(role, open = false) {
  work = Object.hasOwn(WORK, role) ? role : "";
  document.querySelectorAll("[data-work]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.work === work)));
  turnTo(work); // the headline stops on it: "Your design skills," (src/turn.js)
  const kit = $("kit");
  if (kit && work && open) {
    kit.innerHTML = kitHtml(work, fromHere(workHref(work, ED?.key)), { photo: imgHtml(ROLES[work].images?.[0], SIZES.kit), to: siteHref });
    fillIcons(kit);
    kit.hidden = false;
  } else if (kit && !work) kit.hidden = true;
  if ($("workNote")) {
    const chip = work && WORK[work].chip;
    $("workNote").textContent = !work ? WORK_HINT : open ? `${chip} first. Here’s your quick start.`
      : deviceWork() === work ? `${chip} first, as you picked.` : `${chip} first for this visit.`;
    $("workBtns").hidden = !work;
    $("workStart").hidden = !work || !kit || !kit.hidden;
  }
  renderDTry(work);
  renderDPro(work);
  try {
    if (work) sessionStorage.setItem(WORK_KEY, work);
    else sessionStorage.removeItem(WORK_KEY);
  } catch { /* private mode: the choice lasts this page only */ }
}
/* Tailor the page to a kind of work, or to everyone with "". open: as for showWork. */
function pickWork(role, open = false) {
  showWork(role, open);
  tailor({ ...DEFAULTS, role: work || "other" });
}
/* A pick on the pills is the visitor's own choice, so this device keeps it too (or that they went back to everyone). */
document.querySelectorAll("[data-work]").forEach(b => b.addEventListener("click", () => {
  const role = b.dataset.work === work ? "" : b.dataset.work;
  keepWork(role);
  pickWork(role, true);
}));
// "Quick start" opens it for a choice kept from earlier (it doesn't open on its own, so the page doesn't move as it
// loads); focus stays on the line, on "Change".
$("workStart")?.addEventListener("click", () => { pickWork(work, true); $("workChange").focus(); });

/* ---------- "What's your work?" ---------- */
// On a first visit to the home page with no choice made, a pop-up asks, with the kinds of work as buttons and Skip
// (src/askwork.js). A pick opens that work's own page (the owner, 11 Dec 2026: "the pop up choice should go directly
// to the sector page"), and the home page is tailored to it when they come back. Skip stays on the home page, for
// every kind of work. Whatever they choose, Skip included, stays on this device, so it never asks again there;
// "Change" under the pills opens it again. It never stacks with the two notes at the foot of the page: the Mallorca
// edition's note and the plan nudge wait until it's closed (askWaiting), and stay away when the page is leaving.
let askWaiting = false, edWaiting = "", leaving = false;
const askWork = mountWorkAsk({
  onPick: role => {
    keepWork(role);
    if (role) { leaving = true; location.assign(fromHere(workHref(role, ED?.key))); return; }
    pickWork("", false);
    document.querySelector("[data-work]")?.focus({ preventScroll: true });
  },
  onClose: () => { if (!leaving) asked(); },
});
/* The pop-up has closed (or this browser can't show one): what waited for it may show now. */
function asked() {
  askWaiting = false;
  if (edWaiting) offerEdition(edWaiting);
  setTimeout(maybeNudge, 15000);
}
$("workChange")?.addEventListener("click", () => askWork.open(work));

/* A kind of work's page (/for/creative/…): the stories for that work first, newest first, then its world's; all of
   its own (up to six), and never fewer than four. */
function renderWorkNews(role) {
  const list = localFirst(forWork(ISSUE.stories, role, WORK[role].world), ED?.near);
  const own = list.filter(s => s.roles?.includes(role)).length;
  $("wNews").innerHTML = list.slice(0, Math.min(6, Math.max(4, own))).map(dnCard).join("");
}
// On one, that work is the visitor's for the rest of the visit, so the home page and the other pages follow it.
const PAGE_WORK = document.documentElement.dataset.kind;
if (PAGE_WORK && Object.hasOwn(WORK, PAGE_WORK)) {
  showWork(PAGE_WORK);
  renderWorkNews(PAGE_WORK);
}
/* Each tool's own icon where we have one; the spark stays for the rest (src/work.js). */
function fillIcons(root = document) {
  root.querySelectorAll(".wti[data-icon]").forEach(s => { const h = toolIconHtml(s.dataset.icon, 28); if (h) s.innerHTML = h; });
}
fillIcons();

/* ---------- links and the nudge ---------- */
// data-go links scroll smoothly; the plan adds one of its own after this runs, so listen on the document.
document.addEventListener("click", e => {
  const a = e.target.closest("[data-go]");
  if (!a) return;
  const id = a.getAttribute("data-go");
  if (id === "ask") { e.preventDefault(); focusAsk(); return; }
  const t = $(id);
  if (t) { e.preventDefault(); t.scrollIntoView({ behavior: "smooth" }); }
});

// The plan page asks its own questions, so the nudge to start a plan never shows there.
const ON_PLAN = document.documentElement.dataset.page === PLAN_PATH;
const nudgeSeen = () => { try { return sessionStorage.getItem("shaiNudge") === "1"; } catch { return false; } };
function hideNudge(remember) {
  $("nudge").hidden = true;
  if (remember) try { sessionStorage.setItem("shaiNudge", "1"); } catch { /* private mode: the nudge may show again */ }
}
function maybeNudge() {
  if (nudgeSeen() || ON_PLAN || askWaiting || !$("edHint").hidden) return;
  $("nudge").hidden = false;
}
$("nudgeGo").addEventListener("click", () => hideNudge(true));
$("nudgeNo").onclick = () => hideNudge(true);
setTimeout(maybeNudge, 15000);
const onScroll = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (max > 0 && window.scrollY / max > 0.45) { maybeNudge(); window.removeEventListener("scroll", onScroll); }
};
window.addEventListener("scroll", onScroll, { passive: true });

/* ---------- local editions ---------- */
/* On the main site, a visitor the server places where there's a local edition gets one quiet note pointing to it,
   once a session. Only a note: nobody is sent anywhere. Never on an edition, and never over the nudge. */
function hintSeen() { try { return sessionStorage.getItem("shaiEd") === "1"; } catch { return false; } }
function hideEdition() {
  $("edHint").hidden = true;
  try { sessionStorage.setItem("shaiEd", "1"); } catch { /* private mode: the note may show again */ }
}
function offerEdition(where) {
  if (askWaiting) { edWaiting = where; return; } // after "What's your work?" closes
  edWaiting = "";
  const ed = ED ? null : editionForPlace(where);
  if (!ed || hintSeen() || !$("nudge").hidden) return;
  $("edAsk").textContent = ed.ask;
  $("edText").textContent = ed.hint;
  $("edGo").textContent = `Open the ${ed.name} edition`;
  $("edGo").href = `/${ed.key}/`;
  $("edHint").hidden = false;
}
$("edNo").onclick = hideEdition;
$("edGo").addEventListener("click", hideEdition);

// Every Copy button copies the text of the element it names, including ones put on the page later (the plan's prompts,
// the quick start's), so one listener on the page serves them all.
document.addEventListener("click", e => {
  const b = e.target.closest?.(".cp");
  if (b && $(b.getAttribute("data-src"))) copyText($(b.getAttribute("data-src")).textContent, b.parentNode.querySelector(".ok"));
});

/* ---------- images, ads and the weekly email ---------- */
// The sections' pictures, and each kind of work's photo on its page (roles.json "images", slot data-img="role-<key>").
fillSlots({ ...SECTION_IMAGES, ...Object.fromEntries(Object.entries(ROLES).map(([k, r]) => [`role-${k}`, r])) });

/* Today as "YYYY-MM-DD" in the visitor's time zone, for ads' from and until dates. */
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
/* Fill every ad slot ([data-slot]) from ads.json. Slots that show at this screen size are dealt first, so the ads
   people can see are all different. Each box keeps its size whatever happens, so nothing moves. */
function fillAds() {
  const slots = [...document.querySelectorAll("[data-slot]")];
  const seen = slots.filter(s => s.offsetParent !== null);
  const order = [...seen, ...slots.filter(s => !seen.includes(s))];
  // An ad whose image files aren't in src/images/ads is left out rather than shown broken.
  // Nor is a house ad for the page you're already on (This week's ad on the This week page).
  const here = document.documentElement.dataset.page;
  const ready = ADS.ads.filter(a => Object.values(a.images || {}).every(p => adUrl(p))
    && !(here && a.link?.startsWith("#") && pageOf(a.link.slice(1)) === here));
  const picks = deal(ready, order.map(s => s.dataset.slot), today(), Math.random, ED ? ED.key : "");
  order.forEach((slot, i) => {
    const ad = picks[i];
    if (!ad) return;
    slot.querySelector(".adbox").innerHTML = adHtml(ad, slot.dataset.slot, adUrl);
    slot.querySelector(".adlab").insertAdjacentHTML("beforeend", `<span class="adby"> · ${esc(ad.sponsor)}</span>`);
  });
  pointLinks();
}
fillAds();

/* The weekly email is a placeholder until a mailing service is chosen. It isn't a form, so nothing can be submitted,
   with or without JavaScript; the button only says so. */
function notYet() { $("nlStatus").textContent = "Not open yet, so nothing was sent."; }
$("nlGo").addEventListener("click", notYet);
$("nlEmail").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); notYet(); } });

// A kind of work picked earlier in the visit, on this page or another, or kept on this device from an earlier visit.
const saved = keptWork();
if (saved) pickWork(saved);
// None, and never asked on this device: the home page asks, a moment after it's drawn. Not when the address points
// somewhere on the page (/#ask, a story): they came for that.
if ($("workAsk") && !saved && deviceWork() === null && location.hash.length <= 1) {
  askWaiting = true;
  setTimeout(() => { if (!askWork.open()) asked(); }, 600);
}
// The Your apps page, if this is it: its stack starts from the kind of work picked earlier and the place we have.
appsPlace = mountYourApps({ work: tRole, place, showUnset: __SHOW_UNSET__ });
// The plan page, if this is it: it starts from the kind of work picked earlier, the place we have and the sentence
// from the home page's card.
planPage = mountPlanPage({
  work: tRole, place, copy: copyText,
  links: { apps: fromHere(appsHref(ED?.key)), local: siteHref("local"), howItWorks: fromHere("/how-it-works/") },
  img: role => imgHtml(ROLES[role]?.images?.[0], SIZES.role),
});
updateCount();
pointLinks();
// A link to /#ask goes to the box (the other pages' header button did this; it's removed for now). /#get-plan,
// the older link to the question sheet, goes to the plan page.
// The browser's own jump to #ask comes after this script and takes focus off the box, so wait for it.
if (location.hash === "#ask") addEventListener("load", () => setTimeout(focusAsk, 0), { once: true });
else if (location.hash === "#get-plan") location.replace(fromHere(planHref(ED?.key)));
else if (location.hash.length > 1) {
  // Parts this script fills (a tool's review, say) weren't there when the browser looked for #id, so go there now.
  const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (t) requestAnimationFrame(() => t.scrollIntoView());
}

/* ---------- the header's wordmark unfolds into "human intelligence, with ai support" ---------- */
unfold();
// and the headline turns through the kinds of work, unless one is picked
turnKinds();
// Everything's filled: a section page shows what's under its landing now (src/styles.css, "data-ready").
document.documentElement.dataset.ready = "";
