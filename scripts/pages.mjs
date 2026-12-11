// The home page and the section pages (src/data/pages.json), made from index.html at build time (vite.config.js), so
// every page shares one source: change a section in index.html and its page follows. index.html holds everything;
// homeFrom keeps the headline, the dashboard and the weekly email, and pageFrom makes one page: a landing section, its
// sections with the ads beside them and the weekly email. The plan has a page of its own (planFrom, src/planpage.js),
// as do Your apps and each kind of work. Each then points every link at the
// page its target is on. Pure (text in, text out), so the tests run it, and it throws when index.html has changed
// shape, which stops the build rather than ship a page that's quietly missing a part.
import { PAGES, pageOf, hrefFor } from "../src/pages.js";
import { WORK, workLanding, workSections } from "../src/work.js";
import { VOICE } from "../src/voice.js";
import { APPS_PATH, appsLanding, appsSections } from "../src/yourapps.js";
import { proSection } from "../src/pro.js";
import { PLAN_PATH, planLanding, planSections } from "../src/planpage.js";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ID = /^[a-z][\w-]*$/;
const all = re => new RegExp(re.source, `${re.flags.replace("g", "")}g`);

/* The one match of re in html. Anything other than one means index.html has changed shape: say which part. */
function one(html, re, what) {
  const ms = [...html.matchAll(all(re))];
  if (ms.length !== 1) throw new Error(`pages: expected one ${what} in index.html, found ${ms.length}`);
  return ms[0];
}
/* Replace the one match of re in html with make(match, ...groups). */
function once(html, re, make, what) {
  one(html, re, what);
  return html.replace(re, make);
}

/* A section (or Good to know's index, a div) by id: from its opening tag at the start of a line to its closing tag
   at the start of a line. */
const blockRe = id => {
  if (!ID.test(id)) throw new Error(`pages: "${id}" isn't an id`);
  return new RegExp(`\\n<(section|div) [^>]*\\bid="${id}"[^>]*>[\\s\\S]*?\\n</\\1>\\n`);
};
const block = (html, id) => one(html, blockRe(id), `#${id}`)[0].trim();

/* index.html in parts: the head and header down to <main>, the footer and the rest from </main>, and the pieces
   every page keeps. */
function parts(html) {
  const [, pre, main, post] = one(html, /^([\s\S]*?<main id="main">\n)([\s\S]*)(\n<\/main>[\s\S]*)$/, "<main>");
  return {
    pre, main, post,
    hero: one(main, /<div class="wrap wide">\n<section class="hero">[\s\S]*?\n<\/section>\n<\/div>\n/, "hero")[0],
    email: block(main, "newsletter"),
    leaderboard: one(main, /<div class="ad leaderboard"[^\n]*\n/, "leaderboard ad")[0],
    inline: main.match(/<div class="ad box inline"[^\n]*\n/)?.[0] ?? "",
    rail: main.match(/<aside class="rail" aria-label="Advertisements">[\s\S]*?<\/aside>\n/)?.[0] ?? "",
  };
}

/* Point the section bar at the pages (the page you're on marked), and every other in-page link whose target isn't on
   this page at the page it's on. A link to something that's nowhere stops the build. here: this page's key, "" for
   home. ed: the edition's key, "" on the main site. */
function linkUp(html, here, ed) {
  let h = once(html, /(<nav class="cats" aria-label="Sections">\n<div class="wrap wide">\n {2})([^\n]*)/, (m, open, line) => {
    const links = [...line.matchAll(/<a href="#([\w-]+)" data-go="\1">([^<]*)<\/a>/g)];
    if (links.map(l => l[0]).join("") !== line) throw new Error("pages: the section bar has something other than section links");
    return open + links.map(([, id, text]) => {
      const href = hrefFor(id, ed);
      if (!href) throw new Error(`pages: the section bar links to #${id}, which isn't on any page`);
      return `<a href="${href}"${pageOf(id) === here ? ' aria-current="page"' : ""}>${text}</a>`;
    }).join("");
  }, "section bar");
  h = h.replace(/<a ([^>]*?)href="#([\w-]+)" data-go="\2"/g, (m, attrs, id) => {
    if (h.includes(` id="${id}"`)) return m;
    const href = hrefFor(id, ed);
    if (!href) throw new Error(`pages: a link goes to #${id}, which isn't on any page`);
    return `<a ${attrs}href="${href}"`;
  });
  return h;
}

/* The home page: the headline, the dashboard, the weekly email and one ad. The try prompts stay as a template, so the
   dashboard's TRY tile can read them without the section. */
export function homeFrom(html, ed = "") {
  const p = parts(html);
  const prompts = [...block(p.main, "try").matchAll(/<article class="mcard tp">[\s\S]*?<\/article>/g)].map(m => m[0]);
  if (!prompts.length) throw new Error("pages: no try prompts in #try");
  const main = `\n${p.hero}\n${p.email}\n\n<div class="wrap wide homead">\n${p.leaderboard}</div>\n\n`
    + `<template id="tryTpl">\n${prompts.join("\n")}\n</template>\n`;
  return linkUp(p.pre + main + p.post, "", ed);
}

/* The split circle from the footer, beside each page's heading. */
const MARK = '<span class="landmk" aria-hidden="true"><svg viewBox="0 0 220 220" focusable="false"><circle class="rim" cx="110" cy="110" r="109"/><path d="M10 110a100 100 0 0 1 200 0z" fill="#C6FF3D"/><path d="M10 110a100 100 0 0 0 200 0z" fill="#7C5CFF"/><text class="t" x="110" y="70" text-anchor="middle" dominant-baseline="central" fill="#121218">hi</text><text class="t" x="110" y="150" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">ai</text></svg></span>';

/* One page. key: its key in pages.json; ed: { key, name } for an edition, or null. The landing's heading and line
   come from the first section's own head (which then leaves the section, so it isn't said twice), from the page's
   head block, or from pages.json's h1 and lede. */
export function pageFrom(html, key, ed = null) {
  const page = PAGES.pages[key];
  if (!page || !ID.test(key)) throw new Error(`pages: no page "${key}"`);
  const edKey = ed ? ed.key : "";
  const p = parts(html);
  const sections = page.sections.map(id => block(p.main, id));
  let h1 = page.h1 ? esc(page.h1) : "", hid = "pageH", lede = page.lede ? esc(page.lede) : "", more = "";
  if (page.head) {
    const head = block(p.main, page.head);
    h1 ||= one(head, /<h2>([\s\S]*?)<\/h2>/, `#${page.head} heading`)[1];
    lede ||= one(head, /<p>([\s\S]*?)<\/p>/, `#${page.head} line`)[1];
    more = one(head, /<nav class="gtkl" aria-label="[^"]*">[\s\S]*?<\/nav>/, `#${page.head} links`)[0]
      .replace('class="gtkl" aria-label="Good to know"', 'class="landl" aria-label="On this page"');
  } else if (!page.h1) {
    const [line, inner] = one(sections[0], /\n {2}<div class="sechead">(.*)<\/div>(?=\n)/, `#${page.sections[0]} head`);
    const [, id, text] = one(inner, /<h2(?: id="([\w-]+)")?>(.*?)<\/h2>/, `#${page.sections[0]} heading`);
    if (id) hid = id;
    h1 = text;
    lede ||= inner.match(/<p class="dek">(.*?)<\/p>/)?.[1] ?? "";
    const link = inner.match(/<a class="more" [^>]*>.*?<\/a>/)?.[0];
    if (link) more = `<p class="landl">${link}</p>`;
    sections[0] = sections[0].replace(line, "");
  }
  const land = `<div class="wrap wide">\n<section class="land" aria-labelledby="${hid}">\n  <div class="landt">\n`
    + `    <p class="dk${page.tone === "ai" ? " ai" : ""}">${esc(page.kicker)}</p>\n    <h1 id="${hid}">${h1}</h1>\n`
    + (lede ? `    <p class="lede">${lede}</p>\n` : "") + (more ? `    ${more}\n` : "") + `  </div>\n  ${MARK}\n</section>\n</div>\n`;
  const h = p.pre + laidOut(p, land, sections.join("\n\n")) + p.post;
  return linkUp(dress(h, { attrs: ` data-page="${key}"`, path: key, title: page.title, description: page.description }, ed), key, edKey);
}

/* A page's <main>: its landing, its sections with the ads beside them, and the weekly email. top: false leaves out the
   strip at the top of the column, so the ads sit only in the column on the right (and, on narrower screens without
   it, once at the end). */
function laidOut(p, land, sections, { top = true } = {}) {
  return `\n${land}\n<div class="page wrap wide">\n<div class="col">\n\n${top ? p.leaderboard : ""}\n`
    + `${sections}\n\n${p.inline}\n</div>\n${p.rail}</div>\n\n${p.email}\n`;
}

/* A page's <html> attributes, title, description and sharing tags, and the footer's editions pointed at this same
   page in each edition. path: the page's address under the site or the edition, without slashes. */
function dress(html, { attrs, path, title, description }, ed) {
  const name = `HI AI${ed ? ` ${ed.name}` : ""}`;
  let h = once(html, /<html lang="en"([^>]*)>/, (m, rest) => `<html lang="en"${rest}${attrs}>`, "<html> tag");
  h = once(h, /<title>[^<]*<\/title>/, () => `<title>${esc(title)} | ${esc(name)}</title>`, "<title>");
  h = once(h, /<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${esc(description)}">`, "description");
  h = once(h, /<meta property="og:title" content="[^"]*">/, () => `<meta property="og:title" content="${esc(title)} | ${esc(name)}">`, "og:title");
  h = once(h, /<meta property="og:description" content="[^"]*">/, () => `<meta property="og:description" content="${esc(description)}">`, "og:description");
  return once(h, /<p class="eds">[\s\S]*?<\/p>/, m => m.replace(/href="(\/(?:[a-z][\w-]*\/)?)"/g, (x, base) => `href="${base}${path}/"`), "footer editions list");
}

/* The page for a kind of work (src/data/work.json, src/work.js): a landing with its heading, its craft and links to
   its sections, then where AI helps, the tools, this week's stories for it (filled by the page
   script, with their photos), its guardrails and two prompts, and last "Keep me in the know" for pros (src/pro.js).
   role: a key of work.json; ed as for pageFrom. */
export function workFrom(html, role, ed = null) {
  const w = WORK[role];
  if (!w) throw new Error(`pages: no kind of work "${role}"`);
  const edKey = ed ? ed.key : "";
  const p = parts(html);
  const to = id => {
    const href = hrefFor(id, edKey);
    if (!href) throw new Error(`pages: the ${w.slug} page links to #${id}, which isn't on any page`);
    return href;
  };
  const sections = [workSections(role, { to, place: ed?.place ?? "" }), proSection(role, { to })].filter(Boolean).join("\n\n");
  // The ads stay on the right, beside the page, never across it (the owner, 11 Dec 2026: "keep the ads to the right").
  const main = laidOut(p, workLanding(role, MARK), sections, { top: false });
  const title = `${w.chip} ${VOICE.noun}, ${VOICE.further.replace(/\.$/, "")}`;
  const description = `${w.chip} ${VOICE.noun}, ${VOICE.further.replace(/\.$/, "")}: where it helps, the tools worth knowing, this week’s news, guardrails and prompts to copy.`;
  const h = dress(p.pre + main + p.post, { attrs: ` data-page="for/${w.slug}" data-kind="${role}"`, path: `for/${w.slug}`, title, description }, ed);
  return linkUp(h, "for", edKey);
}

/* The Your apps page (src/yourapps.js): a landing, the four questions, the stack the page script fills as people
   answer, and how it's built. ed as for pageFrom; an edition's place is picked to start with. */
export function appsFrom(html, ed = null) {
  const p = parts(html);
  const main = laidOut(p, appsLanding(MARK), appsSections({ place: ed?.place ?? "" }));
  const description = "The AI already in the apps you use, what's free to add, and one paid step at most, within your budget. Every feature checked on its maker's page.";
  const h = dress(p.pre + main + p.post, { attrs: ` data-page="${APPS_PATH}"`, path: APPS_PATH, title: "Your apps", description }, ed);
  return linkUp(h, APPS_PATH, ed ? ed.key : "");
}

/* The plan page (src/planpage.js): a landing, the four questions, the plan the page script fills (from the answers
   alone at once, then the assistant's), and how we make it. ed as for pageFrom; an edition's place is picked to start
   with. */
export function planFrom(html, ed = null) {
  const p = parts(html);
  const main = laidOut(p, planLanding(MARK), planSections({ place: ed?.place ?? "" }));
  const description = "Four quick answers, then a plan for your work: the AI already in your apps, what to try first and a prompt to copy. Free, whatever your level.";
  const h = dress(p.pre + main + p.post, { attrs: ` data-page="${PLAN_PATH}"`, path: PLAN_PATH, title: "Your free plan", description }, ed);
  return linkUp(h, PLAN_PATH, ed ? ed.key : "");
}
