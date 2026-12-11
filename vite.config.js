// Vite builds the static pages into dist/. {{site.x}} in the HTML is filled from site.config.json, and a
// production build on Netlify refuses to finish while any of those values is empty, so the privacy page can't go
// live without saying who runs the site. Images under src/images/ become WebP at build time through
// vite-imagetools (see src/images.js), which also strips their EXIF and location data. Each local edition in
// src/data/editions.json (/mallorca/) is index.html with that edition's changes (scripts/editions.mjs). The home page
// and each section page in src/data/pages.json (/this-week/, /mallorca/this-week/…) are made from it too, as is the
// page for each kind of work in src/data/work.json (/for/creative/, /mallorca/for/creative/…), the Your apps page
// (/your-apps/, src/yourapps.js) and the plan page (/plan/, src/planpage.js) (scripts/pages.mjs).
import { defineConfig } from "vite";
import { imagetools } from "vite-imagetools";
import { readFileSync } from "node:fs";
import { resolve, relative, dirname } from "node:path";
import site from "./site.config.json" with { type: "json" };
import EDITIONS from "./src/data/editions.json" with { type: "json" };
import { applyEdition } from "./scripts/editions.mjs";
import { homeFrom, pageFrom, workFrom, appsFrom, planFrom } from "./scripts/pages.mjs";
import { APPS_PATH } from "./src/yourapps.js";
import { PLAN_PATH } from "./src/planpage.js";
import { WORK } from "./src/work.js";
import { PAGES, relativeHref } from "./src/pages.js";
import { followHtml } from "./scripts/follow.mjs";
import { pledgeHtml, versionsHtml, lineText } from "./src/pledge.js";

const root = import.meta.dirname;
const EDS = Object.keys(EDITIONS.editions);
const PAGE_KEYS = Object.keys(PAGES.pages);
// Every page made from index.html: home, each section page, each kind of work's page, and each of those in each
// edition. [path, edition, page, kind of work, which made page ("apps" or "plan")]
const WORK_PAGES = Object.entries(WORK).map(([role, w]) => [`for/${w.slug}`, role]);
const MADE = [["", "", ""], ...PAGE_KEYS.map(k => [k, "", k]), ...WORK_PAGES.map(([path, role]) => [path, "", "", role]),
  ...EDS.flatMap(e => [[e, e, ""], ...PAGE_KEYS.map(k => [`${e}/${k}`, e, k]), ...WORK_PAGES.map(([path, role]) => [`${e}/${path}`, e, "", role])]),
  // The Your apps page (src/yourapps.js) and the plan page (src/planpage.js), on the site and in each edition.
  ...[["apps", APPS_PATH], ["plan", PLAN_PATH]].flatMap(([kind, at]) => [[at, "", "", "", kind], ...EDS.map(e => [`${e}/${at}`, e, "", "", kind])])];
const madeFile = path => resolve(root, path, "index.html");

const production = process.env.CONTEXT === "production";
// Previews published as a Claude artifact can't follow links from the site's root ("/this-week/"), so a build with
// PREVIEW_LINKS=1 makes every link between pages relative and names index.html. Never set on Netlify.
const relativeLinks = process.env.PREVIEW_LINKS === "1";

/* Replace {{site.operator}}, {{site.contactEmail}} and {{site.domain}} in every page. */
function siteValues() {
  return {
    name: "site-values",
    transformIndexHtml(html) {
      return html.replace(/\{\{site\.(\w+)\}\}/g, (m, k) => {
        const v = site[k];
        if (!v && production) throw new Error(`site.config.json: "${k}" is empty. Fill it in before going live.`);
        return v || `[${k} to be added]`;
      });
    },
  };
}

/* The footer's "Follow" line from site.config.json "social" (scripts/follow.mjs), on every page with a <!--follow-->
   marker. */
function followLine() {
  return {
    name: "follow-line",
    transformIndexHtml: html => html.replace("<!--follow-->", followHtml(site.social, { preview: !production })),
  };
}

/* We say HI AI, from src/data/pledge.json (src/pledge.js): <!--pledge--> in index.html's #pledge, which the pages made
   from it carry to /our-promise/ and the editions, and <!--pledge-versions-->, <!--pledge-spine--> and
   <!--pledge-why--> on /join/. One source, so the site, the kit page and the kit's pictures (scripts/kit.mjs) never
   say different things. */
function pledgeText() {
  return {
    name: "pledge-text",
    transformIndexHtml: html => html.replace("<!--pledge-->", pledgeHtml()).replace("<!--pledge-versions-->", versionsHtml())
      .replace("<!--pledge-spine-->", lineText("spine")).replace("<!--pledge-why-->", lineText("why")),
  };
}

/* Make the home page, each section page and each edition's pages from index.html. The section pages and editions
   have only a stub at their path, which gives the build an entry; runs first ("pre"), so each page then gets the same
   treatment as any other. Reads index.html fresh each time, so the dev server shows edits to it everywhere. An
   edition's changes go in first (scripts/editions.mjs), then the page is cut from the result (scripts/pages.mjs). */
function madePages() {
  return {
    name: "made-pages",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const made = MADE.find(([path]) => ctx.filename === madeFile(path));
        if (!made) return html;
        const [path, ed, page, role, kind] = made;
        let h = path === "" ? html : readFileSync(resolve(root, "index.html"), "utf8");
        if (ed) h = applyEdition(h, ed, EDITIONS.editions[ed]);
        const edition = ed ? { key: ed, name: EDITIONS.editions[ed].name, place: EDITIONS.editions[ed].place } : null;
        if (role) return workFrom(h, role, edition);
        if (kind === "apps") return appsFrom(h, edition);
        if (kind === "plan") return planFrom(h, edition);
        return page ? pageFrom(h, page, edition) : homeFrom(h, ed);
      },
    },
  };
}

/* For a preview build (PREVIEW_LINKS=1): each page's links to other pages, relative to where the page sits. */
function previewLinks() {
  return {
    name: "preview-links",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!relativeLinks) return html;
        const dir = relative(root, dirname(ctx.filename));
        const depth = dir ? dir.split(/[\\/]/).length : 0;
        return html.replace(/(<a [^>]*?href=")(\/[^"]*)"/g, (m, open, href) => `${open}${relativeHref(href, depth)}"`);
      },
    },
  };
}

/* Preload Figtree's Latin file (about 20 KB, every weight) from each page's head, so it starts downloading with the
   stylesheet instead of after it and is usually there before the first paint. When it isn't, the stand-ins in
   src/font-fallbacks.css take the same room, so nothing moves. A plain <link>, so the CSP is untouched. The build
   stops if the file can't be found, rather than quietly dropping the preload. With a relative base (the private
   previews are built with --base ./) the link is relative to each page, as Vite's own links are. */
function preloadFont() {
  let base = "/";
  return {
    name: "preload-font",
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!ctx.bundle) return html; // the dev server serves fonts straight from node_modules
        const font = Object.keys(ctx.bundle).find(f => /^assets\/figtree-latin-wght-normal-[\w-]+\.woff2$/.test(f));
        if (!font) throw new Error("preload-font: Figtree's Latin file is missing from the build");
        const depth = ctx.path.split("/").length - 2; // "/index.html" 0, "/mallorca/index.html" 1
        const href = base === "./" || base === "" ? `${"../".repeat(depth) || "./"}${font}` : `${base}${font}`;
        return [{ tag: "link", attrs: { rel: "preload", href, as: "font", type: "font/woff2", crossorigin: true }, injectTo: "head-prepend" }];
      },
    },
  };
}

export default defineConfig({
  plugins: [madePages(), siteValues(), followLine(), pledgeText(), preloadFont(), imagetools(), previewLinks()],
  // Communities marked askFirst (src/data/communities.json) show in previews and local builds, never on the live site.
  // The Your apps set-up offer shows with its price still "€[set]" in previews and local builds; live, it waits for one.
  define: { __SHOW_ASK_FIRST__: JSON.stringify(!production), __RELATIVE_LINKS__: JSON.stringify(relativeLinks), __SHOW_UNSET__: JSON.stringify(!production) },
  build: {
    // Never inline a font as a data: URL: the CSP's font-src 'self' blocks those, and some of the self-hosted font
    // subsets are small enough that Vite would. Everything else keeps Vite's default.
    assetsInlineLimit: file => (/\.(woff2?|ttf|otf)$/i.test(file) ? false : undefined),
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        how: resolve(import.meta.dirname, "how-it-works/index.html"),
        join: resolve(import.meta.dirname, "join/index.html"),
        privacy: resolve(import.meta.dirname, "privacy/index.html"),
        notFound: resolve(import.meta.dirname, "404.html"),
        ...Object.fromEntries(MADE.filter(([path]) => path).map(([path]) => [path.replaceAll("/", "-"), madeFile(path)])),
      },
    },
  },
});
