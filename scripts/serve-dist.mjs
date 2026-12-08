// A tiny static server for dist/, used by the headless checks in scripts/ (font-fallbacks.mjs, layout-shift.mjs).
// It sends the live CSP from netlify.toml, so a check sees what visitors' browsers enforce, and it can hold font files
// back to imitate a slow connection. /api/* answers 404: the checks are about the page, not the AI.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname, normalize } from "node:path";

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".woff2": "font/woff2", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".txt": "text/plain",
};

/* Read the Content-Security-Policy line out of netlify.toml, so the checks never drift from the live header. */
async function liveCsp() {
  const toml = await readFile(new URL("../netlify.toml", import.meta.url), "utf8");
  const m = toml.match(/Content-Security-Policy\s*=\s*"([^"]+)"/);
  if (!m) throw new Error("netlify.toml: no Content-Security-Policy found");
  // upgrade-insecure-requests would push a plain-http local server to https; everything else stays as live.
  return m[1].replace(/;\s*upgrade-insecure-requests/, "");
}

/**
 * Serve dir on a free local port.
 * @param {string} dir the built site (dist/)
 * @param {{fontDelay?: number}} [opts] fontDelay: ms to hold every .woff2 back, as a slow connection would
 * @returns {Promise<{origin: string, close: () => void}>}
 */
export async function serveDist(dir, { fontDelay = 0 } = {}) {
  const csp = await liveCsp();
  const server = http.createServer(async (req, res) => {
    let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (p.startsWith("/api/") || p.includes("..")) { res.writeHead(404); return res.end(); }
    if (p.endsWith("/")) p += "index.html";
    try {
      const body = await readFile(join(dir, p));
      const ext = extname(p);
      if (ext === ".woff2" && fontDelay) await new Promise(r => setTimeout(r, fontDelay));
      res.writeHead(200, { "content-type": TYPES[ext] || "application/octet-stream", "content-security-policy": csp, "cache-control": "no-store" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

/* playwright-core is not one of the site's packages (nothing in the build needs it). Point PLAYWRIGHT_CORE at a copy;
   by default the one in the launch-service install UI on this Mac. Chrome itself comes from Playwright's cache. */
export async function chromium() {
  const { createRequire } = await import("node:module");
  const at = process.env.PLAYWRIGHT_CORE || "/Users/chrisvincent/brand-brain-slackbot-proto/launch-service/install-ui/node_modules/playwright-core";
  return createRequire(import.meta.url)(at).chromium;
}
