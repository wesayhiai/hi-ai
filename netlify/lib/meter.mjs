// The spend meter for the AI calls: what written plans and situation reads cost this month and today, and how many of
// each there were today. Netlify
// Blobs, store "ai-meter" (deploy previews and branch deploys use "ai-meter-preview"). One small JSON per month and
// per day, updated with compare-and-swap so two plans at once can't lose each other's spend. No answers, no text,
// no addresses: only totals. Adapted from Shake It Local's meter.
//
// The cap: paid calls stop once the month reaches monthlyCapUsd or today reaches dailyShare of it (both kinds share
// the money), or today has had dailyPlanCap plans (dailySituationCap situations, for the home page box), until the
// next day or month. If the meter can't be read, nothing is spent.

import { getStore } from "@netlify/blobs";

const mem = new Map();
/* A stand-in store for tests and local runs without Netlify Blobs. */
function memStore() {
  return {
    async getWithMetadata(key) { const v = mem.get(key); return v ? { data: JSON.parse(v.data), etag: v.etag } : null; },
    async setJSON(key, value, opts = {}) {
      const cur = mem.get(key);
      if (opts.onlyIfMatch && (!cur || cur.etag !== opts.onlyIfMatch)) return { modified: false };
      if (opts.onlyIfNew && cur) return { modified: false };
      mem.set(key, { data: JSON.stringify(value), etag: String(Math.random()) });
      return { modified: true };
    },
  };
}
/* The meter for this deploy: production counts separately from previews. */
export function meterStore(context) {
  try { return getStore(context?.deploy?.context === "production" ? "ai-meter" : "ai-meter-preview"); }
  catch (err) { console.warn("No Netlify Blobs here, so the meter lives in memory:", err.message); return memStore(); }
}
const month = () => new Date().toISOString().slice(0, 7);
const day = () => new Date().toISOString().slice(0, 10);

async function read(store, key) {
  try {
    const r = await store.getWithMetadata(key, { type: "json" });
    return r ? { data: r.data || {}, etag: r.etag } : { data: {}, etag: null };
  } catch (err) {
    console.error("Meter read failed:", err);
    return { data: {}, etag: null, failed: true };
  }
}

// What each kind of call is counted as: the per-day count, its cap in the settings, and the per-month outcome tally.
const KINDS = {
  plan: { count: "plans", cap: "dailyPlanCap", outcomes: "outcomes" },
  situation: { count: "situations", cap: "dailySituationCap", outcomes: "situationOutcomes" },
  assist: { count: "assists", cap: "dailyAssistCap", outcomes: "assistOutcomes" },
};

/* May we make another call of this kind ("plan", "situation" or "assist")?
   {ok: true} or {ok: false, why: "meter" | "month" | "day" | "plans" | "situations" | "assists"}. */
export async function allowed(store, cfg, kind = "plan") {
  const k = KINDS[kind] || KINDS.plan;
  const [m, d] = await Promise.all([read(store, `month/${month()}`), read(store, `day/${day()}`)]);
  if (m.failed || d.failed) return { ok: false, why: "meter" };
  if ((m.data.usd || 0) >= cfg.monthlyCapUsd) return { ok: false, why: "month" };
  if ((d.data.usd || 0) >= cfg.monthlyCapUsd * cfg.dailyShare) return { ok: false, why: "day" };
  if ((d.data[k.count] || 0) >= (cfg[k.cap] ?? 0)) return { ok: false, why: k.count };
  return { ok: true };
}

async function bump(store, key, fn) {
  for (let i = 0; i < 4; i++) {
    const cur = await read(store, key);
    if (cur.failed) return false;
    const res = await store.setJSON(key, fn(structuredClone(cur.data)), cur.etag ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (res && res.modified !== false) return true;
  }
  console.error("Meter update lost after 4 tries:", key);
  return false;
}

/* Add one call's spend. kind: "plan" | "situation" | "assist". outcome: "ok" | "refused" | "cut" | "failed" (counted per month
   and kind, for a quick health check). */
export async function record(store, { usd = 0, outcome = "ok", kind = "plan" }) {
  const k = KINDS[kind] || KINDS.plan;
  const addUsd = d => ({ ...d, usd: Math.round(((d.usd || 0) + usd) * 1e6) / 1e6 });
  await Promise.all([
    bump(store, `month/${month()}`, d => {
      const n = addUsd(d);
      n[k.count] = (n[k.count] || 0) + 1;
      n[k.outcomes] ||= {};
      n[k.outcomes][outcome] = (n[k.outcomes][outcome] || 0) + 1;
      return n;
    }),
    bump(store, `day/${day()}`, d => { const n = addUsd(d); n[k.count] = (n[k.count] || 0) + 1; return n; }),
  ]);
}
