// Daily counts, kept without cookies: how many plans the plan page's assistant (/api/assist) wrote each day, and how
// many of its calls it turned away or couldn't finish. Netlify Blobs, store "counts" (deploy previews, branch deploys
// and netlify dev use "counts-preview", as the spend meter does). One small JSON per month:
//   month/2026-12 → {"2026-12-11": {"plans": 3, "changes": 1, "plansFailed": 1}, …}
// A number per counter per day and nothing else: no IP addresses, no browser, no text, no answers, nothing that could
// tell one visitor from another. Days run midnight to midnight UTC. Read them with scripts/counts.mjs.
//
// The counters:
//   plans          the assistant wrote a plan (the first version, sent whole to the page)
//   changes        it rewrote a plan with a change the visitor asked for (two at most a plan)
//   plansRefused   a call turned away by the spend meter (a cap reached, or the meter couldn't be read)
//   plansFailed    a call to Claude went wrong: busy, a refusal, cut short, an unreadable reply, or the visitor left
//                  before it finished
// Refused and failed count calls, not plans: a plan takes up to five calls (src/plan/assist.js), and the visitor gets
// the plan from their answers alone whichever call stops. A follow-up question asked is not counted.
// Not counted: requests turned away before that (other sites, bad JSON, the AI switched off), and Netlify's per-IP
// rate limit, which answers 429 before our function runs, so we never see those requests.
//
// Until the plan page (11 Dec 2026) the counts came from /api/plan and /api/situation: "plans" were written starter
// plans, and "situations", "situationsRefused" and "situationsFailed" the home page box. Those days keep their numbers
// and scripts/counts.mjs still shows them; nothing adds to the situation counters now.
//
// Blobs has no atomic increment. Each count reads the month's JSON (a strong read where the platform offers one, so
// it isn't a cached copy) and writes it back only if nobody wrote in between (compare-and-swap on the etag, as the
// spend meter does), with a short random wait before each retry, up to 6 tries. Counts that arrive together all
// land; only a burst that loses 6 races in a row, or Blobs being down, drops one. So the numbers can be a little low,
// never high. One key per event, counted by listing, would never lose one, but it leaves a key per plan and needs a
// listing of thousands of keys to read a day; for audience figures a rare undercount is the better trade.
//
// Counting never touches the reply: the functions start it without waiting and hand it to context.waitUntil, it gives
// up after 4 seconds, and it never throws. Its logs name the counter, never anything about the request.

import { getStore } from "@netlify/blobs";

export const COUNTERS = ["plans", "changes", "plansRefused", "plansFailed"];

const TRIES = 6;
const GIVE_UP_MS = 4_000;

/* A stand-in store for tests and plain Node, where there's no Netlify Blobs. Exported so tests can read it, or make
   it hang or fail to check that the reply never waits for a count. */
export const memoryCounts = (() => {
  const mem = new Map();
  return {
    mem,
    async getWithMetadata(key) { const v = mem.get(key); return v ? { data: JSON.parse(v.data), etag: v.etag } : null; },
    async setJSON(key, value, opts = {}) {
      const cur = mem.get(key);
      if (opts.onlyIfMatch && (!cur || cur.etag !== opts.onlyIfMatch)) return { modified: false };
      if (opts.onlyIfNew && cur) return { modified: false };
      mem.set(key, { data: JSON.stringify(value), etag: String(Math.random()) });
      return { modified: true };
    },
  };
})();

/* The counts for this deploy: production counts apart from previews. */
export function countStore(context) {
  try { return getStore(context?.deploy?.context === "production" ? "counts" : "counts-preview"); }
  catch { return memoryCounts; }
}

/* Today's date (UTC) and the key of its month. */
export const dayOf = (now = new Date()) => now.toISOString().slice(0, 10);
export const monthKey = day => `month/${day.slice(0, 7)}`;

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function read(store, key) {
  let r;
  try {
    r = await store.getWithMetadata(key, { type: "json", consistency: "strong" });
  } catch {
    r = await store.getWithMetadata(key, { type: "json" }); // No strong reads here (netlify dev): a plain one.
  }
  return r ? { data: r.data && typeof r.data === "object" ? r.data : {}, etag: r.etag } : { data: {}, etag: null };
}

/* Add one to a counter for today. Resolves true once it's saved, false if it couldn't be. */
export async function add(store, name, now = new Date()) {
  if (!COUNTERS.includes(name)) return false;
  const day = dayOf(now);
  const key = monthKey(day);
  for (let i = 0; i < TRIES; i++) {
    if (i) await sleep(20 + Math.random() * 80 * i);
    const cur = await read(store, key);
    const days = { ...cur.data };
    const today = { ...(days[day] || {}) };
    today[name] = (Number.isInteger(today[name]) ? today[name] : 0) + 1;
    days[day] = today;
    const res = await store.setJSON(key, days, cur.etag ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (res && res.modified !== false) return true;
  }
  console.warn("Count lost after", TRIES, "tries:", name);
  return false;
}

/* Count one event without making the visitor wait. Starts the count, hands it to context.waitUntil (so the platform
   lets it finish after the reply), and returns it, already safe: it resolves false on any failure or after `ms`,
   and never rejects. The functions never await it. */
export function tally(context, name, { store, ms = GIVE_UP_MS } = {}) {
  const done = new Promise(resolve => {
    const timer = setTimeout(() => { console.warn("Count gave up:", name); resolve(false); }, ms);
    timer.unref?.();
    let work;
    try { work = add(store || countStore(context), name); } catch (err) { work = Promise.reject(err); }
    work.then(
      ok => { clearTimeout(timer); resolve(ok); },
      err => { clearTimeout(timer); console.warn("Count not saved:", name, err?.name || "error"); resolve(false); },
    );
  });
  try { context?.waitUntil?.(done); } catch { /* Not every runtime has waitUntil; the count still runs. */ }
  return done;
}
