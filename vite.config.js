// Vite builds the static pages into dist/. {{site.x}} in the HTML is filled from site.config.json, and a
// production build on Netlify refuses to finish while any of those values is empty, so the privacy page can't go
// live without saying who runs the site. Images under src/images/ become WebP at build time through
// vite-imagetools (see src/images.js), which also strips their EXIF and location data.
import { defineConfig } from "vite";
import { imagetools } from "vite-imagetools";
import { resolve } from "node:path";
import site from "./site.config.json" with { type: "json" };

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

export default defineConfig({
  plugins: [siteValues(), imagetools()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        how: resolve(import.meta.dirname, "how-it-works/index.html"),
        privacy: resolve(import.meta.dirname, "privacy/index.html"),
        notFound: resolve(import.meta.dirname, "404.html"),
      },
    },
  },
});
