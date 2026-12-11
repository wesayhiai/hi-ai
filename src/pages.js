// The site's pages (src/data/pages.json): each dashboard tile and each stop on the section bar has a page of its own,
// made at build time from index.html (scripts/pages.mjs). This says which page a part of the site is on and gives
// that page's address, on the main site or a local edition. Pure, so the build, the page script and the tests share it.
import PAGES from "./data/pages.json" with { type: "json" };

export { PAGES };
const OWNER = new Map();
for (const [slug, p] of Object.entries(PAGES.pages)) {
  for (const id of [p.head, ...p.sections].filter(Boolean)) OWNER.set(id, slug);
}

/* The page a part of the site is on: its page's key, "" for the home page (the box, #ask), or null when nothing has
   that id. A tool's review (review-<slug>) is on the tools page, a pro item (pro-<id>) on the pro page, and the plan
   (#plan, and its parts, pl-…) on the plan page (src/planpage.js). */
export function pageOf(id) {
  if (OWNER.has(id)) return OWNER.get(id);
  if (/^review-[a-z0-9-]+$/.test(id)) return "tools";
  if (/^pro-[a-z0-9-]+$/.test(id)) return "pro";
  if (id === "ask") return "";
  if (id === "plan" || /^pl-[a-z0-9-]+$/.test(id)) return "plan";
  return null;
}

/* The address of a part of the site from edition ed ("" on the main site). A page's own landing or first section is
   the page itself; anything further down it gets its #id. null when there's no such part. */
export function hrefFor(id, ed = "") {
  const slug = pageOf(id);
  if (slug === null) return null;
  const base = `/${ed ? `${ed}/` : ""}${slug ? `${slug}/` : ""}`;
  const p = slug ? PAGES.pages[slug] : null;
  return (p && (id === p.head || id === p.sections[0])) || id === slug ? base : `${base}#${id}`;
}

/* An address from the site's root as a link from a page `depth` folders down, naming index.html: for previews that
   can't follow links from the root (the Claude artifact viewer). "/this-week/#x" two folders down is
   "../../this-week/index.html#x". Anything that isn't a root address is left as it is. */
export function relativeHref(href, depth) {
  const m = /^\/([^#]*)(#.*)?$/.exec(href);
  if (!m) return href;
  const [, path, hash = ""] = m;
  return `${"../".repeat(depth)}${path === "" || path.endsWith("/") ? `${path}index.html` : path}${hash}`;
}
