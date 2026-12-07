// Vite builds the static pages into dist/. {{site.x}} in the HTML is filled from site.config.json, and a
// production build on Netlify refuses to finish while any of those values is empty, so the privacy page can't go
// live without saying who runs the site. Images under src/images/ become WebP at build time through
// vite-imagetools (see src/images.js), which also strips their EXIF and location data. Each local edition in
// src/data/editions.json (/mallorca/) is index.html with that edition's changes (scripts/editions.mjs).
import { defineConfig } from "vite";
import { imagetools } from "vite-imagetools";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import site from "./site.config.json" with { type: "json" };
import EDITIONS from "./src/data/editions.json" with { type: "json" };
import { applyEdition } from "./scripts/editions.mjs";
import { followHtml } from "./scripts/follow.mjs";

const root = import.meta.dirname;
const editionFile = key => resolve(root, key, "index.html");

const production = process.env.CONTEXT === "production";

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

/* Build each edition's page from index.html. Its own <key>/index.html is only a stub that gives the build an entry;
   runs first ("pre"), so the edition then gets the same treatment as the home page. Reads index.html fresh each
   time, so the dev server shows edits to it on the edition too. */
function editionPages() {
  return {
    name: "edition-pages",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const key = Object.keys(EDITIONS.editions).find(k => ctx.filename === editionFile(k));
        return key ? applyEdition(readFileSync(resolve(root, "index.html"), "utf8"), key, EDITIONS.editions[key]) : html;
      },
    },
  };
}

export default defineConfig({
  plugins: [editionPages(), siteValues(), followLine(), imagetools()],
  // Communities marked askFirst (src/data/communities.json) show in previews and local builds, never on the live site.
  define: { __SHOW_ASK_FIRST__: JSON.stringify(!production) },
  build: {
    // Never inline a font as a data: URL: the CSP's font-src 'self' blocks those, and some of the self-hosted font
    // subsets are small enough that Vite would. Everything else keeps Vite's default.
    assetsInlineLimit: file => (/\.(woff2?|ttf|otf)$/i.test(file) ? false : undefined),
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        how: resolve(import.meta.dirname, "how-it-works/index.html"),
        privacy: resolve(import.meta.dirname, "privacy/index.html"),
        notFound: resolve(import.meta.dirname, "404.html"),
        ...Object.fromEntries(Object.keys(EDITIONS.editions).map(k => [k, editionFile(k)])),
      },
    },
  },
});
