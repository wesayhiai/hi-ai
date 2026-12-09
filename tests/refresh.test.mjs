// The weekly refresh (scripts/refresh.mjs, docs/refresh.md): reading feeds, picking candidates for each kind of
// work, and the stale report. Offline: fixtures here, no network. Also checks the list of trusted sources it reads.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { parseFeed, candidates, plainUrl, knownUrls, staleReport, clean } from "../scripts/refresh.mjs";
import WORK from "../src/data/work.json" with { type: "json" };

const RSS = `<?xml version="1.0"?><rss><channel><title>Trade News</title>
<item><title><![CDATA[Accountants try AI for bank reconciliations &amp; VAT]]></title><link>https://example.org/a?utm_source=rss</link>
<pubDate>Mon, 07 Dec 2026 09:00:00 GMT</pubDate><description>&lt;p&gt;A survey of 400 bookkeepers.&lt;/p&gt;</description></item>
<item><title>Office party season tips</title><link>https://example.org/b</link><pubDate>Tue, 08 Dec 2026 09:00:00 GMT</pubDate></item>
<item><title>Old AI story</title><link>https://example.org/c</link><pubDate>Mon, 02 Nov 2026 09:00:00 GMT</pubDate></item>
</channel></rss>`;
const ATOM = `<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Teachers and generative tools</title>
<link rel="alternate" href="https://example.net/t1"/><published>2026-12-05T10:00:00Z</published><summary>Lesson planning with AI.</summary></entry></feed>`;
const SRC = { name: "Trade News", type: "trade press", roles: ["finance"], places: ["uk"] };

test("RSS and Atom feeds read into title, link, date and summary", () => {
  /** Both shapes the sources use; CDATA and entities come out as text. */
  const r = parseFeed(RSS);
  assert.equal(r.length, 3);
  assert.deepEqual(r[0], { title: "Accountants try AI for bank reconciliations & VAT", url: "https://example.org/a?utm_source=rss", date: "2026-12-07", summary: "A survey of 400 bookkeepers." });
  assert.deepEqual(parseFeed(ATOM).map(x => [x.title, x.url, x.date]), [["Teachers and generative tools", "https://example.net/t1", "2026-12-05"]]);
  assert.deepEqual(parseFeed("not a feed"), []);
  assert.equal(clean("a&#8217;s &amp; b"), "a’s & b");
});

test("candidates are recent, about AI, new to the site, and tagged with their kinds of work", () => {
  /** The office-party story isn't about AI, the November one is too old, and words in the story add kinds of work. */
  const c = candidates(parseFeed(RSS), SRC, { since: "2026-11-29", known: new Set() });
  assert.deepEqual(c.map(x => x.url), ["https://example.org/a"]);
  assert.deepEqual(c[0].roles, ["finance"]);
  const t = candidates(parseFeed(ATOM), { ...SRC, roles: [] }, { since: "2026-11-29", known: new Set() });
  assert.deepEqual(t[0].roles, ["teacher"]);
  const known = new Set([plainUrl("https://example.org/a/")]);
  assert.equal(candidates(parseFeed(RSS), SRC, { since: "2026-11-29", known }).length, 0, "already on the site");
});

test("the stale report flags thin kinds of work, old stories and checks that are due", () => {
  /** What the weekly session works through first. */
  const data = {
    stories: { stories: [{ title: "New", roles: ["finance"], date: "2026-12-08", links: [] }, { title: "Old", roles: ["finance"], date: "2026-10-01", links: [] }] },
    feed: { lastUpdated: "2026-11-01", items: [] }, pods: { lastUpdated: "2026-12-01" },
    tools: { checked: "2026-10-30", tools: [{ name: "Quiet", roles: ["finance"], latest: { date: "2026-08-01" } }] },
    work: { work: { finance: {}, teacher: {} } },
  };
  const r = staleReport(data, "2026-12-09");
  assert.deepEqual(r.thinWork.map(w => w.work), ["finance", "teacher"]);
  assert.deepEqual(r.oldStories.map(s => s.title), ["Old"]);
  assert.equal(r.toolsChecked.due, true);
  assert.deepEqual(r.quietTools.map(t => t.name), ["Quiet"]);
  assert.equal(r.feed.due, true);
  assert.equal(r.podcasts.due, false);
  assert.deepEqual(r.perWork.finance, { stories: 2, fresh: 1, tools: 1 });
});

test("links the site already has are known, without tracking codes", () => {
  /** So a story we've covered isn't offered again next week. */
  const k = knownUrls({ stories: { stories: [{ links: [{ url: "https://x.org/s?utm_medium=email" }] }] }, feed: { items: [{ url: "https://y.org/f/" }] }, work: { work: { a: { others: [{ url: "https://z.org/o" }] } } } });
  assert.deepEqual([...k], ["https://x.org/s", "https://y.org/f", "https://z.org/o"]);
});

test("the trusted sources: every kind of work has some, each labelled, with a real site and feed", () => {
  /** sources.json is what the refresh reads. Types say what kind of source it is, so a vendor never passes as news. */
  const { sources } = JSON.parse(fs.readFileSync(new URL("../src/data/sources.json", import.meta.url), "utf8"));
  const TYPES = ["trade press", "news", "official", "research", "union", "professional body", "vendor"];
  const kinds = Object.keys(WORK.work);
  for (const s of sources) {
    assert.ok(s.name, "a name");
    assert.ok(TYPES.includes(s.type), `${s.name}: type ${s.type}`);
    assert.match(s.site, /^https:\/\/[^\s]+$/, `${s.name}: site`);
    assert.ok(s.feed === null || /^https:\/\/[^\s]+$/.test(s.feed), `${s.name}: feed`);
    assert.ok(Array.isArray(s.roles) && s.roles.every(r => kinds.includes(r)), `${s.name}: roles`);
    assert.ok(Array.isArray(s.places) && s.places.length, `${s.name}: places`);
  }
  for (const k of kinds) assert.ok(sources.filter(s => s.roles.includes(k)).length >= 2, `${k}: at least two sources`);
  assert.equal(new Set(sources.map(s => s.name)).size, sources.length, "each source once");
});
