// Checks every outside link on the site: the data files (local help, stories, reading list) and the pages.
// Fails (exit 1) on a dead link, or on one that now redirects to a site's home page, which usually means the page
// it pointed at has gone. Sites that turn away automated checks (401/403/429, or a certificate chain only browsers
// complete) are listed as warnings to look at by hand, not failures. Checked by hand on 6 Dec 2026: Dezeen, Fast
// Company, OECD, CareerOneStop, OpenLearn, the DOL state offices page and mites.gob.es all open in a browser; the
// TUC shows a Cloudflare check.
//
// Two more kinds are warnings, not failures (11 Dec 2026, after CI flagged links that open fine in a browser):
// - A site that doesn't answer in time, even on a second try. CI runs in the US, and some local sites only answer
//   visitors from their own country: palma.es (PalmaActiva) opens from Spain but times out from GitHub. Others are
//   just slow once: an Asana article took over 20 seconds on GitHub and half a second from Spain. A site that has
//   really gone usually fails to resolve (ENOTFOUND), refuses the connection or answers 404, and those still fail.
// - Any request that fails before an answer (a timeout, a dropped connection) is tried once more after a short pause:
//   GitHub's runners hit a different flaky site each run. One that drops the connection twice goes on the by-hand
//   list like a timeout: turistec.org drops GitHub's connections every time and opens every time from Spain.
// - Response headers too big for Node: gemini.google.com sends about 26 KB, over Node's 16 KB default. Run with
//   --max-http-header-size=65536 (npm run links and CI do), and anything bigger still is listed, not failed.
//
//   npm run links                            all links
//   npm run links -- --json                  the same, as JSON (for CI logs)
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const files = [
  ...fs.readdirSync(path.join(root, "src/data")).filter(f => f.endsWith(".json")).map(f => path.join("src/data", f)),
  "index.html", "how-it-works/index.html", "privacy/index.html",
];

/* Every http(s) URL in a file, with where it came from. */
function urlsIn(file) {
  const text = fs.readFileSync(path.join(root, file), "utf8");
  return [...text.matchAll(/https?:\/\/[^\s"'<>)]+/g)].map(m => m[0].replace(/[.,]$/, ""));
}
const found = new Map();
for (const f of files) for (const u of urlsIn(f)) if (!found.has(u)) found.set(u, f);

const HOMEISH = /^\/?([a-z]{2}([-_][a-z]{2})?\/?)?(index\.html?)?$/i;
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15 HI-AI-link-check";

/* One request, tried a second time after a pause if it failed before any answer (a timeout, a dropped
   connection), so a bad moment doesn't count as dead. An answer, even a 404, is never retried. */
const TIMEOUTS = new Set(["UND_ERR_CONNECT_TIMEOUT", "TimeoutError"]);
const DROPPED = new Set(["UND_ERR_SOCKET", "ECONNRESET"]);
async function get(href) {
  const once = () => fetch(href, { redirect: "manual", signal: AbortSignal.timeout(20_000), headers: { "user-agent": UA, accept: "text/html,*/*" } });
  try {
    return await once();
  } catch (err) {
    if (/CERT|SIGNATURE|SELF_SIGNED|HEADERS_OVERFLOW/.test(err.cause?.code || err.name)) throw err;
    await new Promise(done => setTimeout(done, 3000));
    return await once();
  }
}

/* Follow redirects by hand (up to 6) so we can see where a link really ends up. */
async function check(url) {
  let current = url;
  for (let hop = 0; hop < 6; hop++) {
    let res;
    try {
      res = await get(current);
    } catch (err) {
      const code = err.cause?.code || err.name;
      // Some government sites send an incomplete certificate chain: browsers fill the gap, Node doesn't.
      if (/CERT|SIGNATURE|SELF_SIGNED/.test(code)) return { url, status: "blocked", detail: `certificate: ${code}` };
      if (DROPPED.has(code)) return { url, status: "blocked", detail: `connection dropped, twice: ${code} (some sites turn away visitors from other countries)` };
      if (TIMEOUTS.has(code)) return { url, status: "blocked", detail: `no answer in time, twice: ${code} (some sites only answer visitors from their own country)` };
      if (code === "UND_ERR_HEADERS_OVERFLOW") return { url, status: "blocked", detail: "response headers too big for the checker" };
      return { url, status: "dead", detail: code };
    }
    res.body?.cancel().catch(() => {});
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const next = res.headers.get("location");
      if (!next) return { url, status: "dead", detail: `${res.status} with no location` };
      current = new URL(next, current).href;
      continue;
    }
    const was = new URL(url), now = new URL(current);
    const movedHome = current !== url && !HOMEISH.test(was.pathname) && HOMEISH.test(now.pathname) && !now.search;
    if (res.status >= 200 && res.status < 300) return { url, status: movedHome ? "home" : "ok", detail: current === url ? "" : `→ ${current}` };
    if ([401, 403, 429, 999].includes(res.status)) return { url, status: "blocked", detail: `${res.status}${current === url ? "" : ` at ${current}`}` };
    return { url, status: "dead", detail: `${res.status}${current === url ? "" : ` at ${current}`}` };
  }
  return { url, status: "dead", detail: "too many redirects" };
}

const urls = [...found.keys()];
const results = [];
for (let i = 0; i < urls.length; i += 8) results.push(...await Promise.all(urls.slice(i, i + 8).map(check)));
for (const r of results) r.file = found.get(r.url);

if (process.argv.includes("--json")) console.log(JSON.stringify(results, null, 1));
else {
  const show = s => results.filter(r => r.status === s);
  for (const [s, title] of [["dead", "Dead"], ["home", "Now redirect to a home page"], ["blocked", "Blocked automated checks (check by hand)"]]) {
    const list = show(s);
    if (list.length) console.log(`\n${title}:\n${list.map(r => `  ${r.url}  ${r.detail}  (${r.file})`).join("\n")}`);
  }
  console.log(`\n${results.length} links: ${show("ok").length} fine, ${show("dead").length} dead, ${show("home").length} to a home page, ${show("blocked").length} blocked.`);
}
process.exit(results.some(r => r.status === "dead" || r.status === "home") ? 1 : 0);
