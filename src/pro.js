// "I'm a pro: keep me in the know" (src/data/pro.json, 10 Dec 2026, the owner: "add an 'im a pro' Keep me in the
// know. section or flash. this starts to become a more geeky tech section for people wanting to push their skills,
// smart connections, specific tools, agents in [their] industry apps. Did you know sharing the latest release for
// figma, xero or whatever the industry apps or tools are"). One short "Did you know" per release inside the apps each
// kind of work already uses: a new AI feature, a smart connection between apps, or an agent. Each comes from the
// maker's own release note, with what it's good for, a "Keep in mind", what stays yours, and a line on any technical
// word it needs. Newest first.
// It shows in three places: its own page (/pro/, the #pro section, filled by src/main.js), a tile on the home
// dashboard that follows the picked kind of work, and a section at the foot of each kind of work's page (made at
// build time by scripts/pages.mjs). Pure (data in, HTML text out), so the build, the page script and the tests share it.
import P from "./data/pro.json" with { type: "json" };
import W from "./data/work.json" with { type: "json" };

export const PRO = P;
const WORK = W.work;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const NEW_TAB = '<span class="vh">, opens in a new tab</span>';
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* "2026-11-23" as "23 Nov 2026"; a month alone ("2026-11", when the maker's page gives no day) as "Nov 2026". */
export function proDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d ? `${d} ` : ""}${MONTHS[m - 1]} ${y}`;
}

/* The id of an item's card, wherever it's shown in full: its address on the /pro/ page is #pro-<id>. */
export const proId = item => `pro-${item.id}`;

/* Every item, newest first, or with role's items first (still newest first within each group). Nothing is dropped. */
export function proList(role = "") {
  const all = [...P.items].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (!role) return all;
  return [...all.filter(i => i.roles.includes(role)), ...all.filter(i => !i.roles.includes(role))];
}
/* Only role's items, newest first. */
export const proFor = role => proList().filter(i => i.roles.includes(role));

// Small marks for the three sorts of item, drawn here so nothing loads from elsewhere: a spark for a new feature, two
// linked rings for a connection, and a loop of steps for an agent.
const ICONS = {
  release: '<path d="M12 3l2 5.6L19.6 11 14 13l-2 5.6-2-5.6L4.4 11 10 8.6z" fill="currentColor"/>',
  connection: '<path d="M9.5 14.5l5-5M8 11l-2 2a3.5 3.5 0 0 0 5 5l2-2M16 13l2-2a3.5 3.5 0 0 0-5-5l-2 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  agent: '<path d="M5 12a7 7 0 0 1 12-4.9M19 12a7 7 0 0 1-12 4.9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M17.5 3.5v4h-4M6.5 20.5v-4h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
};
export const proIcon = kind => `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">${ICONS[kind]}</svg>`;

/* The kinds of work an item is for, by their chips' words: "Finance · Admin". */
const worksOf = item => item.roles.map(r => WORK[r]?.chip).filter(Boolean).join(" · ");

/* One item in full: what sort it is, when, and which kinds of work it's for; the "Did you know" line (it names the
   app) and what's new; what it's good for and what to keep in mind; what stays yours; a line on each technical word;
   and the maker's own note. withId: false where its id would repeat (a kind of work's page shows its own, and the
   address of each item is on the /pro/ page). */
export function proCard(item, { withId = true, level = 3 } = {}) {
  const k = P.kinds[item.kind], h = `h${level}`;
  const terms = (item.terms ?? []).map(t => P.terms[t]).filter(Boolean)
    .map(t => `<p class="proterm"><b>${esc(t.word)}:</b> ${esc(t.means)}</p>`).join("");
  return `<article class="proc"${withId ? ` id="${proId(item)}"` : ""}>`
    + `<p class="prom"><span class="prok k-${esc(item.kind)}">${proIcon(item.kind)}${esc(k.label)}</span><span class="prod">${esc(proDate(item.date))}</span><span class="prow">${esc(worksOf(item))}</span></p>`
    + `<${h}>${esc(item.title)}</${h}>`
    + `<p class="prowhat">${esc(item.what)}</p>`
    + `<dl class="prodl"><div><dt>Good for</dt><dd>${esc(item.goodFor)}</dd></div><div><dt>Keep in mind</dt><dd>${esc(item.keepInMind)}</dd></div></dl>`
    + `<p class="keep2"><b>Stays yours:</b> ${esc(item.staysYours)}</p>${terms}`
    + `<p class="prosrc"><a class="src" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.by)}’s own note<span class="vh"> on ${esc(item.app)}, opens in a new tab</span></a></p>`
    + `</article>`;
}

/* One item on the dashboard tile: what sort it is, when, and its "Did you know" line, going to it in full on the
   /pro/ page. href: that address. */
export function proMini(item, href) {
  return `<a class="pm" href="${esc(href)}"><span class="pmh"><span class="prok k-${esc(item.kind)}">${proIcon(item.kind)}${esc(P.kinds[item.kind].label)}</span>`
    + `<span class="pmd">${esc(proDate(item.date))}</span></span><span class="pmt">${esc(item.title)}</span></a>`;
}

/* The section at the foot of a kind of work's page: its own items, newest first, and a link to every kind of work's.
   to(id): the address of a part of the site from that page (src/pages.js hrefFor). */
export function proSection(role, { to }) {
  const items = proFor(role);
  if (!items.length) return "";
  return `<section class="wsec wpro" id="w-pro">\n`
    + `  <div class="sechead"><h2>Keep me in the know</h2><a class="more" href="${to("pro")}">Every kind of work</a>`
    + `<p class="dek">For when you use AI most weeks: what’s new inside the apps you work in, newest first, each from the maker’s own note.</p></div>\n`
    + `  <p class="prolab"><span class="prot" aria-hidden="true">I’m a pro</span>${proKindsLine()}</p>\n`
    + `  <div class="progrid">\n${items.map(i => `  ${proCard(i, { withId: false })}`).join("\n")}\n  </div>\n</section>`;
}

/* The three sorts, as a key: "New in the app", "Smart connection", "Agent", each with what it means for screen
   readers (the cards and the /pro/ page say it in words). */
export function proKindsLine() {
  return `<span class="prokinds">${Object.entries(P.kinds).map(([k, v]) => `<span class="prok k-${k}">${proIcon(k)}${esc(v.label)}<span class="vh">: ${esc(v.means)}</span></span>`).join("")}</span>`;
}
