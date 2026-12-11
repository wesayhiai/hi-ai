// A page for each kind of work (src/data/work.json, 8 Dec 2026, the owner: "just need an industry and there is an
// industry specific page, best tools, news, guard rails etc"), and the quick start that opens under the headline when
// someone picks theirs. Everything here comes from data that's already checked: the tasks and their tools from
// roles.json, the tool links from platforms.json, the reviews from tools.json and the guardrails from guardrails.json.
// work.json adds the page's address, its heading, the stories that go first and one guardrail of its own.
// Pure (data in, HTML text out), so the build (scripts/pages.mjs), the page script (src/main.js) and the tests share it.
import { VOICE } from "./voice.js";
import PRO from "./data/pro.json" with { type: "json" };
import W from "./data/work.json" with { type: "json" };
import ROLES from "./data/roles.json" with { type: "json" };
import GUARD from "./data/guardrails.json" with { type: "json" };
import PLATFORMS from "./data/platforms.json" with { type: "json" };
import TOOLS from "./data/tools.json" with { type: "json" };
import ISSUE from "./data/stories.json" with { type: "json" };
import { taggedFor, newest } from "./match.js";

export const WORK = W.work;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ext = (url, inner) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${inner}</a>`;
const NEW_TAB = '<span class="vh">, opens in a new tab</span>';
const lower = s => s.charAt(0).toLowerCase() + s.slice(1);
const NUMBER = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/* "2026-12-09" as "9 December 2026", for the "Updated" lines. */
const dayLabel = iso => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

/* The page for a kind of work, from edition ed ("" on the main site): /for/creative/ or /mallorca/for/creative/. */
export function workHref(role, ed = "") {
  return `/${ed ? `${ed}/` : ""}for/${WORK[role].slug}/`;
}

/* The first n prompts for a kind of work, from its tasks' ready prompts (roles.json "example", written in the words of
   that work), as { title, prompt, keep }: TRY on the home page starts with three, and its page shows them all. None
   for "Something else" or a role we don't know. */
export function workTries(role, n = 3) {
  const r = ROLES[role];
  if (!r || role === "other") return [];
  const a = /^[aeiou]/i.test(r.name) ? "an" : "a";
  return r.tasks.slice(0, n).map(t => ({
    title: t.title,
    prompt: t.example || `I’m ${a} ${r.name}. Help me with this: ${lower(t.title)}. Here’s what I have: [describe it or paste it, with names removed]. Give me a first version I can check and change.`,
    keep: t.craft,
  }));
}

/* The reviewed tools made for a kind of work (tools.json "roles"), alphabetically so none is favoured. */
export function roleTools(role) {
  return TOOLS.tools.filter(t => t.roles?.includes(role)).sort((a, b) => a.name.localeCompare(b.name, "en"));
}

// The reviewed tool behind each kind of tool a task names (tools.json "suite": Copilot for Microsoft 365…), for its
// icon and its review. "Xero or QuickBooks" names two, so the accounting tools have neither here; the finance page
// lists Xero and Dext with their reviews under the tools made for the work.
const REVIEWED = Object.fromEntries(TOOLS.tools.filter(t => t.suite).map(t => [t.suite, t.slug]));
const hasReview = slug => TOOLS.tools.some(t => t.slug === slug);
// A spark, where a tool has no icon of its own. The page script swaps in the tool's icon where there is one.
const SPARK = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false"><path d="M12 2.5l2.3 6.2 6.2 2.3-6.2 2.3-2.3 6.2-2.3-6.2L3.5 11l6.2-2.3z" fill="currentColor"/></svg>';

/* The paid tools a kind of work's tasks name (not "the assistant you already use", which the free card covers), each
   with the tasks it helps with and what to use in it, in alphabetical order so no brand is favoured. */
export function workTools(role) {
  const by = new Map();
  for (const t of ROLES[role].tasks) {
    for (const [key, text] of Object.entries(t.tools)) {
      if (key === "assistant") continue;
      if (!by.has(key)) by.set(key, []);
      by.get(key).push({ task: t.title, text });
    }
  }
  return [...by].map(([key, uses]) => {
    const links = PLATFORMS.tools[key] ?? [];
    const slug = REVIEWED[key] ?? "";
    return { key, name: key === "accounting" ? "Your accounting software" : links[0]?.name ?? key, links, uses, slug, review: slug && hasReview(slug) ? `review-${slug}` : "" };
  }).sort((a, b) => a.name.localeCompare(b.name, "en"));
}

/* The quick start under the headline once someone picks their work: the first task split into what stays theirs and
   what AI can support, their skills first as everywhere on the site (the owner, 8 Dec 2026: "you skills should be
   first"), the one thing to watch in that work, and a way to the page for it. pageHref: that page's address from
   here. */
export function kitHtml(role, pageHref, { photo = "", to = id => `#${id}` } = {}) {
  const w = WORK[role], t = ROLES[role].tasks[0], tools = roleTools(role);
  const toolLinks = tools.length ? `<p class="kth">Tools for ${esc(lower(w.chip))}</p><p class="ktools">${tools.map(x =>
    `<a href="${esc(to(`review-${x.slug}`))}"><span class="wti" data-icon="${x.slug}">${SPARK}</span>${esc(x.name)}</a>`).join("")}</p>` : "";
  const prompt = t.example ? `<p class="kpr" id="kitPr"><span>${esc(t.example)}</span></p><p class="row"><button class="btn alt sm cp" type="button" data-src="kitPr">Copy<span class="vh"> the prompt</span></button><span class="ok" role="status"></span></p>` : "";
  return `<div class="kcs"><div class="kc kme"><b>${VOICE.own}</b><p class="kct">${esc(t.title)}</p><p>${esc(t.craft)}</p></div>`
    + `<div class="kc kai"><b>${VOICE.ai}</b><p>${esc(t.ai)}</p>${prompt}</div>`
    + `<div class="kc kwatch"><b>Watch out</b><p class="kct">${esc(w.watch.title)}</p><p>${esc(w.watch.text)}</p>${toolLinks}</div></div>`
    + `<a class="kc kgo" href="${esc(pageHref)}">${photo ? `<span class="media r16x9 kph">${photo}</span>` : ""}<b>Everything for ${esc(lower(w.chip))}</b><p>The tools, this week’s news, how others do it, guardrails and prompts.</p>`
    + `<span class="kgoa">Open it<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>`;
}

// The sections of a page for a kind of work, in order, for the landing's links.
export const WORK_SECTIONS = [["w-tasks", "Where AI helps"], ["w-tools", "Tools"], ["w-news", "This week"], ["w-others", "How others do it"], ["w-guards", "Guardrails"], ["w-prompts", "Prompts"]];

/* The sections of one kind of work's page: a kind of work with disciplines in work.json (Creative: design, art
   direction, copywriting…) shows them first, and one with pro items (src/data/pro.json) ends with them. */
export function workSectionsFor(role) {
  const pro = PRO.items.some(i => i.roles.includes(role)) ? [["w-pro", "In the know"]] : [];
  return [...(WORK[role]?.disciplines ? [["w-crafts", "Every craft"]] : []), ...WORK_SECTIONS, ...pro];
}

/* The landing of a page for a kind of work: its heading, its craft, a way into the plan page with this work picked
   (the page keeps the work for the visit, src/main.js showWork) and links to the sections below. No switcher to
   the other kinds of work (the owner, 8 Dec 2026: "remove this from the landing of the individual sector pages").
   mark: the split circle. A kind of work with a photo (roles.json "images") shows it beside the heading, with the
   circle on its corner: the slot has its shape from the start, and the page script fills it (src/images.js). */
export function workLanding(role, mark) {
  const w = WORK[role], r = ROLES[role];
  const side = r.images?.length
    ? `<div class="wpic"><div class="media r4x3 noimg tone-sun" data-img="role-${role}" data-sizes="(min-width: 1000px) 400px, (min-width: 680px) 38vw, 100vw" aria-hidden="true"></div>${mark}</div>`
    : mark;
  return `<div class="wrap wide">\n<section class="land wland" aria-labelledby="pageH">\n  <div class="landt">\n`
    + `    <p class="dk">Your work</p>\n    <h1 id="pageH">Your ${esc(w.skills)} ${VOICE.noun}, <mark>${VOICE.further}</mark></h1>\n`
    + `    <p class="lede">${esc(r.craft)} That stays yours. Here’s where AI can take it further.</p>\n`
    + `    <p class="wplan"><a class="btn blue sm" href="#plan" data-go="plan">Get a plan for this work</a></p>\n`
    + `    <nav class="landl" aria-label="On this page">${workSectionsFor(role).map(([id, t]) => `<a href="#${id}" data-go="${id}">${t}</a>`).join("")}</nav>\n`
    + `  </div>\n  ${side}\n</section>\n</div>\n`;
}

/* The sections of a page for a kind of work. to(id): the address of a part of the site from this page (src/pages.js
   hrefFor). place: the edition's place, for the privacy guardrail's link to the regulator there. */
export function workSections(role, { to, place = "" }) {
  const w = WORK[role], r = ROLES[role];
  const head = (h, dek, more = "") => `  <div class="sechead"><h2>${h}</h2>${more}<p class="dek">${dek}</p></div>\n`;

  // A real week in this work (work.json "week"): three moments the tasks below help with.
  const week = w.week?.length ? `  <ol class="wweek" aria-label="A week in ${esc(lower(w.chip))}">${w.week.map(m => `<li><b>${esc(m.when)}</b><span>${esc(m.text)}</span></li>`).join("")}</ol>\n` : "";
  /* The jobs as one table (the owner, 11 Dec 2026: "simplify the where ai can help section without losing the
     detail"): a row each, the job, what your skills bring, and where AI supports it with the free way in under it.
     The two column labels are said once at the top; on a narrow column each row carries its own. */
  const tasks = `  <div class="wjh" aria-hidden="true"><span>The job</span><span><b class="wjl wjm">${VOICE.own}</b></span><span><b class="wjl wja">${VOICE.ai}</b></span></div>\n`
    + r.tasks.map((t, i) => `  <article class="wjob"><h3>${i + 1}. ${esc(t.title)}</h3>`
      + `<p class="wme"><b class="wjl wjm">${VOICE.own}</b>${esc(t.craft)}</p>`
      + `<p class="wai"><b class="wjl wja">${VOICE.ai}</b>${esc(t.ai)}<span class="wjfree"><b>Free way in:</b> ${esc(t.free)}</span></p></article>`).join("\n");

  // The tools made for this work first (tools.json "roles"), each with our short take, its price and its review.
  const own = roleTools(role).map(t => `  <article class="wt wown" id="wt-${t.slug}"><h3><span class="wti" data-icon="${t.slug}">${SPARK}</span><span>${esc(t.name)} <span class="dby">from ${esc(t.by)}</span></span></h3>`
    + `<p>${esc(t.ourTake)}</p><ul>${t.goodFor.map(g => `<li>${esc(g)}</li>`).join("")}</ul><p class="wtp">${esc(t.price.short)}</p>`
    + `<p class="wtl">${ext(t.site ?? t.price.url, `Official page${NEW_TAB}`)}<span aria-hidden="true"> · </span><a href="${to(`review-${t.slug}`)}">Our review</a></p></article>`);
  const tools = workTools(role).map(t => `  <article class="wt"><h3><span class="wti"${t.slug ? ` data-icon="${t.slug}"` : ""}>${SPARK}</span><span>${esc(t.name)}</span></h3>`
    + `<ul>${t.uses.map(u => `<li><b>${esc(u.task)}.</b> ${esc(u.text)}</li>`).join("")}</ul>`
    + `<p class="wtl">${t.links.length > 1 ? "Official pages" : "Official page"}: ${t.links.map(l => ext(l.url, `${esc(l.name)}${NEW_TAB}`)).join('<span aria-hidden="true"> · </span>')}`
    + (t.review ? `<span aria-hidden="true"> · </span><a href="${to(t.review)}">Our review</a>` : "") + `</p></article>`);
  const free = PLATFORMS.free.map(f => f.name);
  tools.push(`  <article class="wt wfree"><h3><span class="wti">${SPARK}</span><span>Free to start</span></h3>`
    + `<p>${free.slice(0, -1).join(", ")} and ${free.at(-1)} each have a free tier. Already pay for one? Start there. Keep names and private details out.</p>`
    + `<p class="wtl">Free to try: ${PLATFORMS.free.map(f => ext(f.url, `${esc(f.name)}${NEW_TAB}`)).join('<span aria-hidden="true"> · </span>')}`
    + `<span aria-hidden="true"> · </span><a href="${to("latest-tools")}">Our reviews</a></p></article>`);

  const guards = [{ ...w.watch, own: true }, ...w.guards.map(k => ({ ...GUARD[k], link: k === "privacy" ? PLATFORMS.privacy[place] ?? null : null }))];

  // Every one of the work's prompts.
  const tries = workTries(role, r.tasks.length).map((t, i) => `  <article class="mcard tp"><div class="body"><h3>${i + 1}. ${esc(t.title)}</h3>`
    + `<div class="pr" id="wp${i + 1}">${esc(t.prompt)}</div><p class="keep">Stays yours: ${esc(lower(t.keep))}</p>`
    + `<div class="row"><button class="btn alt sm cp" type="button" data-src="wp${i + 1}">Copy</button><span class="ok" role="status"></span></div></div></article>`).join("\n");

  // The kinds of work inside this one (Creative: design, art direction, copywriting…), each split the same way.
  const crafts = (w.disciplines ?? []).map(d => `  <article class="task wcraft"><header><h3>${esc(d.name)}</h3></header>`
    + `<div class="split"><div class="me"><b>${VOICE.own}</b>${esc(d.skills)}</div><div class="ai"><b>${VOICE.ai}</b>${esc(d.ai)}</div></div></article>`).join("\n");
  const craftNames = (w.disciplines ?? []).slice(0, 3).map((d, i) => i ? lower(d.name) : d.name).join(", ");

  // Real, published examples of people in this work using AI (work.json "others"), each with its source.
  const others = (w.others ?? []).map(o => `  <article class="wo"><h3>${esc(o.who)}</h3><p>${esc(o.what)}</p><p class="keep2"><b>Stays theirs:</b> ${esc(o.stayedHuman)}</p>`
    + `<p class="srcs">${ext(o.url, `${esc(o.source)}, ${esc(dayLabel(o.date))}${NEW_TAB}`)}</p></article>`).join("\n");
  const ownNews = taggedFor(ISSUE.stories, role), newsDate = newest(ownNews);
  const toolsDate = newest([{ date: TOOLS.checked }]);

  return [
    ...(crafts ? [`<section class="wsec" id="w-crafts">\n${head(`Every ${esc(w.skills)} craft`, `${esc(craftNames)} and more. What stays yours in each, and where AI can take it further.`)}<div class="wcrafts">\n${crafts}\n</div>\n</section>`] : []),
    `<section class="wsec" id="w-tasks">\n${head("Where AI can help", `A week in ${esc(lower(w.chip))}, and ${NUMBER[r.tasks.length] ?? r.tasks.length} jobs in it, each split into what your know-how brings and where AI can take it further.`)}${week}<div class="wjobs">\n${tasks}\n</div>\n</section>`,
    `<section class="wsec" id="w-tools">\n${head("Apps worth knowing", `${own.length ? `Made for ${esc(lower(w.chip))} first, then what you may already pay for` : "Start with what you already pay for, or a free assistant"}. In alphabetical order, and nobody pays to be here.`)}`
      + (toolsDate ? `<p class="upd">Prices and news checked ${esc(dayLabel(toolsDate))}</p>\n` : "") + `<div class="wtools">\n${[...own, ...tools].join("\n")}\n</div>\n</section>`,
    `<section class="wsec" id="w-news">\n${head("This week, for your work", "What changed in AI, and what it means for you. Stories for your work come first.", `<a class="more" href="${to("weekly")}">All this week’s stories</a>`)}`
      + (newsDate ? `<p class="upd">Updated ${esc(dayLabel(newsDate))}</p>\n` : "")
      + `<div class="wnews" id="wNews"><p class="empty"><a href="${to("weekly")}">Read this week’s stories</a></p></div>\n</section>`,
    `<section class="wsec" id="w-others">\n${head(`How others in ${esc(lower(w.chip))} use it`, "Real people and teams, as reported, with what they keep for themselves. Follow each link for the full story.")}`
      + (others ? `<div class="wothers">\n${others}\n</div>` : `<p class="empty">Stories from people in ${esc(lower(w.chip))} are on their way.</p>`) + "\n</section>",
    `<section class="wsec" id="w-guards">\n${head("Guardrails", "The few rules that keep your work, your clients and your name safe.")}<div class="grid2">\n`
      + guards.map(g => `  <div class="tile${g.own ? " keep" : ""}"><h3>${esc(g.title)}</h3><p>${esc(g.text)}</p>`
        + (g.link ? `<p class="glink">${ext(g.link.url, `${esc(g.link.name)}${NEW_TAB}`)}</p>` : "") + "</div>").join("\n") + "\n</div>\n</section>",
    `<section class="wsec" id="w-prompts">\n${head("Prompts for your week", "One for each job above. Paste it into any free assistant and swap the [brackets] for your own words.")}<div class="cgrid two">\n${tries}\n</div>\n`
      + `<div class="wcta"><p>Want a plan for your exact week? Four quick answers.</p><a class="btn blue" href="#plan" data-go="plan">Get a plan for this work</a></div>\n</section>`,
  ].join("\n\n");
}
