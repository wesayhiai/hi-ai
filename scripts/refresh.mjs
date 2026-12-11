// The weekly refresh (docs/refresh.md): what's new from the trusted sources for each kind of work, and what on the
// site has gone stale. It never changes the site's data. It writes content/inbox/<date>.json (the candidates, for the
// weekly session to read, check at the source and write up in the house style) and prints a short report. No keys
// and no AI: feeds in, a list out.
//
//   node scripts/refresh.mjs                 fetch the feeds, write the inbox, print the report
//   node scripts/refresh.mjs --dry-run       the same, but write nothing
//   node scripts/refresh.mjs --days 14       look further back than the default 10 days
//   node scripts/refresh.mjs --offline       skip the feeds: only the stale report
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { rolesIn } from "../src/plan/situation.js";
import { thumbReport, allCourses } from "./video-thumbs.mjs";

const root = path.resolve(import.meta.dirname, "..");
const readJson = f => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15 HI-AI-refresh";
const DAY = 86400000;

// What counts as being about AI, for sources that cover everything in their trade. Whole words where short.
const AI_WORDS = /(?<![\p{L}])(ai|a\.i\.|ia|genai|llms?|chatgpt|openai|copilot|gemini|claude|anthropic|chatbots?|machine learning|artificial intelligence|inteligencia artificial|generative|agentic|ai agents?|automation)(?![\p{L}])/iu;

/* Text with tags, CDATA and the common entities taken out, spaces tidied. */
export function clean(s = "") {
  // Entities first, then tags: many feeds send their summary's HTML escaped (&lt;p&gt;…).
  return String(s).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

/* The first <tag>…</tag> in some XML, cleaned, or "". */
const tag = (xml, names) => {
  for (const n of names) {
    const m = new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, "i").exec(xml);
    if (m) return clean(m[1]);
  }
  return "";
};

/* The items of an RSS or Atom feed as { title, url, date (YYYY-MM-DD or ""), summary }. Forgiving: a feed it can't
   read gives no items rather than an error. */
export function parseFeed(xml) {
  const blocks = [...xml.matchAll(/<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)].map(m => m[2]);
  return blocks.map(b => {
    const href = /<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i.exec(b) ?? /<link[^>]*href=["']([^"']+)["']/i.exec(b);
    const url = (href ? href[1] : tag(b, ["link", "guid"])).replace(/&amp;/g, "&").trim();
    const when = tag(b, ["pubDate", "published", "updated", "dc:date"]);
    const t = Date.parse(when);
    return { title: tag(b, ["title"]), url, date: Number.isNaN(t) ? "" : new Date(t).toISOString().slice(0, 10), summary: tag(b, ["description", "summary", "content:encoded", "content"]).slice(0, 400) };
  }).filter(x => x.title && /^https?:\/\//.test(x.url));
}

/* A link without tracking parameters or a trailing slash, for spotting what the site already has. */
export function plainUrl(u) {
  try {
    const x = new URL(u);
    for (const k of [...x.searchParams.keys()]) if (/^(utm_|fbclid|gclid|mc_|ref$|cmpid)/i.test(k)) x.searchParams.delete(k);
    x.hash = "";
    return x.toString().replace(/\/$/, "");
  } catch { return u; }
}

/* The candidates from one source's items: about AI (unless the source is all AI), recent, not on the site already;
   each tagged with the kinds of work it's for, the source's own plus any its words name. */
export function candidates(items, source, { since, known }) {
  return items
    .filter(x => !x.date || x.date >= since)
    .filter(x => source.allAi || AI_WORDS.test(`${x.title} ${x.summary}`))
    .filter(x => !known.has(plainUrl(x.url)))
    .map(x => ({
      ...x, url: plainUrl(x.url), source: source.name, type: source.type, places: source.places,
      roles: [...new Set([...source.roles, ...rolesIn(`${x.title} ${x.summary}`)])],
    }));
}

/* Every link the site's content already points to, so the same story isn't suggested twice. */
export function knownUrls({ stories, feed, work }) {
  const urls = [
    ...stories.stories.flatMap(s => s.links.map(l => l.url)),
    ...feed.items.map(n => n.url),
    ...Object.values(work.work).flatMap(w => (w.others ?? []).map(o => o.url)),
  ];
  return new Set(urls.map(plainUrl));
}

/* What needs a look this week: per kind of work, how many of its stories are fresh; old stories; tools whose prices
   and news were checked too long ago; reading list and podcasts left too long. today: "YYYY-MM-DD". */
export function staleReport({ stories, feed, tools, pods, work }, today) {
  const age = iso => (iso ? Math.round((Date.parse(today) - Date.parse(iso)) / DAY) : Infinity);
  const perWork = Object.fromEntries(Object.keys(work.work).map(k => {
    const own = stories.stories.filter(s => s.roles?.includes(k));
    return [k, { stories: own.length, fresh: own.filter(s => age(s.date) <= 21).length, tools: tools.tools.filter(t => t.roles?.includes(k)).length }];
  }));
  return {
    today,
    thinWork: Object.entries(perWork).filter(([, v]) => v.fresh < 3).map(([k, v]) => ({ work: k, ...v })),
    oldStories: stories.stories.filter(s => age(s.date) > 21).map(s => ({ title: s.title, date: s.date ?? "", days: age(s.date) })),
    toolsChecked: { date: tools.checked, days: age(tools.checked), due: age(tools.checked) > 30 },
    quietTools: tools.tools.filter(t => age(t.latest?.date) > 60).map(t => ({ name: t.name, latest: t.latest?.date ?? "", days: age(t.latest?.date) })),
    feed: { date: feed.lastUpdated, days: age(feed.lastUpdated), due: age(feed.lastUpdated) > 14 },
    podcasts: { date: pods.lastUpdated, days: age(pods.lastUpdated), due: age(pods.lastUpdated) > 30 },
    perWork,
  };
}

/* One feed, with a timeout and one retry on a busy server. Returns its text, or throws with the reason. */
async function fetchFeed(url, tries = 2) {
  for (let i = 1; ; i++) {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*" }, redirect: "follow", signal: AbortSignal.timeout(20000) });
    if (res.ok) return res.text();
    if (i >= tries || !(res.status === 429 || res.status >= 500)) throw new Error(`HTTP ${res.status}`);
    await new Promise(r => setTimeout(r, 3000));
  }
}

/* The report as short text for the terminal and the weekly session. */
function reportText(out) {
  const r = out.stale, lines = [`HI AI refresh, ${out.date}: ${out.candidates.length} candidates from ${out.sources.filter(s => s.ok).length} of ${out.sources.length} sources (last ${out.days} days)`];
  const failed = out.sources.filter(s => !s.ok && s.feed);
  if (failed.length) lines.push(`Feeds that failed: ${failed.map(s => `${s.name} (${s.error})`).join(", ")}`);
  const byWork = {};
  for (const c of out.candidates) for (const k of c.roles) byWork[k] = (byWork[k] ?? 0) + 1;
  lines.push(`Candidates by kind of work: ${Object.entries(byWork).map(([k, n]) => `${k} ${n}`).join(", ") || "none"}`);
  lines.push(`Kinds of work with fewer than 3 fresh stories: ${r.thinWork.map(w => `${w.work} (${w.fresh})`).join(", ") || "none"}`);
  lines.push(`Stories older than 21 days: ${r.oldStories.length}`);
  lines.push(`Tool prices and news last checked ${r.toolsChecked.date} (${r.toolsChecked.days} days)${r.toolsChecked.due ? ": due" : ""}`);
  if (r.quietTools.length) lines.push(`Tools with no news for 60+ days: ${r.quietTools.map(t => t.name).join(", ")}`);
  lines.push(`Reading list updated ${r.feed.date}${r.feed.due ? ": due" : ""}; podcasts ${r.podcasts.date}${r.podcasts.due ? ": due" : ""}`);
  if (out.thumbs) lines.push(thumbLine(out.thumbs));
  return lines.join("\n");
}

/* The video thumbnails' line in the report (scripts/video-thumbs.mjs): they're refreshed every week, so this says
   "due" whenever one is over 7 days old, and names any that are missing, past 30 days or left over. */
export function thumbLine(t) {
  const bits = [t.missing.length && `missing for ${t.missing.join(", ")}`, t.expired.length && `past 30 days for ${t.expired.join(", ")}`,
    t.unused.length && `unused files ${t.unused.join(", ")}`].filter(Boolean);
  const due = t.due.length || bits.length;
  return `Video thumbnails: ${due ? "due, run node scripts/video-thumbs.mjs" : "fresh"}${bits.length ? ` (${bits.join("; ")})` : ""}`;
}

async function main(argv) {
  const dry = argv.includes("--dry-run"), offline = argv.includes("--offline");
  const days = Number(argv[argv.indexOf("--days") + 1]) || 10;
  const today = new Date().toISOString().slice(0, 10), since = new Date(Date.now() - days * DAY).toISOString().slice(0, 10);
  const data = {
    stories: readJson("src/data/stories.json"), feed: readJson("src/data/feed.json"), tools: readJson("src/data/tools.json"),
    pods: readJson("src/data/podcasts.json"), work: readJson("src/data/work.json"),
  };
  const { sources } = readJson("src/data/sources.json");
  const known = knownUrls(data), seen = new Set(), found = [], log = [];
  for (const s of offline ? [] : sources) {
    if (!s.feed) { log.push({ name: s.name, feed: null, ok: false, error: "no feed: check the site by hand" }); continue; }
    try {
      const items = parseFeed(await fetchFeed(s.feed));
      const c = candidates(items, s, { since, known }).filter(x => !seen.has(x.url) && seen.add(x.url));
      found.push(...c);
      log.push({ name: s.name, feed: s.feed, ok: true, items: items.length, candidates: c.length });
    } catch (e) {
      log.push({ name: s.name, feed: s.feed, ok: false, error: e.message || String(e) });
    }
  }
  found.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const videos = readJson("src/data/videos.json"), thumbDir = path.join(root, "src/images/videos");
  const thumbFiles = fs.existsSync(thumbDir) ? fs.readdirSync(thumbDir).filter(f => /\.jpe?g$/.test(f)) : [];
  const thumbs = { courses: allCourses(videos).length, ...thumbReport(videos, thumbFiles, today) };
  const out = { date: today, days, sources: log, candidates: found, stale: staleReport(data, today), thumbs };
  if (!dry) {
    const dir = path.join(root, "content/inbox");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${today}.json`), `${JSON.stringify(out, null, 1)}\n`);
  }
  console.log(reportText(out));
  if (!dry) console.log(`\nWrote content/inbox/${today}.json`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main(process.argv.slice(2));
