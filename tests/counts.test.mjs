// The daily counts (netlify/lib/counts.mjs) and the owner's table (scripts/counts.mjs): what /api/assist counts, that
// only numbers are kept, that a count never holds up or breaks a reply, and that the script reads and prints them,
// days from before the plan page included. Against the fake Anthropic API and a stand-in Netlify CLI: no network, no
// spend. (Until 11 Dec 2026 /api/plan and /api/situation did the counting; the owner said yes to removing them.)
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, chmodSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { start, setMode } from "../scripts/fake-anthropic.mjs";
import { COUNTERS, memoryCounts, add, tally, dayOf, monthKey } from "../netlify/lib/counts.mjs";
import { dayList, monthsOf, rows, render } from "../scripts/counts.mjs";

let server, assist;
const SITE = "https://hi.example";
const SECRET = "Pineapple-7731 runs a bakery in Sóller";

before(async () => {
  server = await start(0);
  process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${server.address().port}`;
  process.env.ANTHROPIC_API_KEY = "sk-ant-test";
  ({ default: assist } = await import("../netlify/functions/assist.mts"));
});
after(() => server.close());

/* A request context like Netlify's, collecting what the function hands to waitUntil. */
function context() {
  const pending = [];
  return { pending, geo: { country: { code: "ES" }, subdivision: { code: "IB" } }, deploy: { context: "production" }, waitUntil: p => pending.push(p) };
}
/* One call as the plan page sends it. At "new" the assistant asks one follow-up; with one turn answered it writes the
   plan; with a change it rewrites it. The visitor's goal carries SECRET, to check it never reaches the counts. */
const body = (over = {}) => ({
  answers: { role: "hospitality", audience: "owner", place: "pm", budget: "0", experience: "never", apps: [{ key: "google", paid: true }], teamSize: "1-5" },
  goal: SECRET, job: "", turns: [], changes: [], ...over,
});
const TURN = [{ q: "Where does this job slow you down most?", a: "The first draft" }];
const ask = (ctx, b = body()) => assist(new Request(`${SITE}/api/assist`, {
  method: "POST", headers: { "content-type": "application/json", origin: SITE }, body: JSON.stringify(b),
}), ctx);
const write = ctx => ask(ctx, body({ turns: TURN }));
const change = ctx => ask(ctx, body({ turns: TURN, changes: ["Shorter, please"] }));

/* Every counter summed over everything the stand-in store holds, so a test can compare before and after. */
function totals() {
  const t = Object.fromEntries(COUNTERS.map(k => [k, 0]));
  for (const { data } of memoryCounts.mem.values()) for (const day of Object.values(JSON.parse(data))) for (const [k, v] of Object.entries(day)) t[k] += v;
  return t;
}
/* Run one request to the end (its whole body read, its counts settled) and say which counters moved. */
async function counted(fn) {
  const was = totals();
  const ctx = context();
  const res = await fn(ctx);
  const text = await res.text();
  await Promise.all(ctx.pending);
  const now = totals();
  return { res, text, moved: Object.fromEntries(COUNTERS.filter(k => now[k] !== was[k]).map(k => [k, now[k] - was[k]])) };
}
/* Run one case with some environment variables set, then put them back. */
async function withEnv(vars, fn) {
  const old = Object.fromEntries(Object.keys(vars).map(k => [k, process.env[k]]));
  Object.assign(process.env, vars);
  try { return await fn(); } finally { for (const [k, v] of Object.entries(old)) if (v === undefined) delete process.env[k]; else process.env[k] = v; }
}

test("a plan written counts once, a change counts apart, and a follow-up question doesn't count", async () => {
  /** The owner's three numbers: plans written, refused and failed. A change is a second write for the same plan, so
      it has its own counter rather than inflating the plans. */
  setMode("ok");
  const q = await counted(ask);
  assert.equal(JSON.parse(q.text).kind, "ask");
  assert.deepEqual(q.moved, {});
  const p = await counted(write);
  assert.equal(JSON.parse(p.text).kind, "plan");
  assert.deepEqual(p.moved, { plans: 1 });
  const c = await counted(change);
  assert.equal(JSON.parse(c.text).kind, "plan");
  assert.deepEqual(c.moved, { changes: 1 });
});

test("a call the meter turns away counts as refused, and one that goes wrong as failed", async () => {
  /** Refused and failed count calls, at any stage: the visitor gets the plan from their answers alone either way. */
  setMode("ok");
  for (const vars of [{ AI_MONTHLY_CAP_USD: "0" }, { AI_DAILY_ASSIST_CAP: "0" }]) {
    await withEnv(vars, async () => {
      assert.deepEqual((await counted(ask)).moved, { plansRefused: 1 }, JSON.stringify(vars));
      assert.deepEqual((await counted(write)).moved, { plansRefused: 1 }, JSON.stringify(vars));
    });
  }
  for (const mode of ["401", "429", "credit", "refusal", "cut", "garbage"]) {
    setMode(mode);
    assert.deepEqual((await counted(write)).moved, { plansFailed: 1 }, mode);
    assert.deepEqual((await counted(ask)).moved, { plansFailed: 1 }, mode);
  }
  setMode("ok");
});

test("requests turned away at the door, or with the AI off, aren't counted", async () => {
  /** Other sites and bad requests are noise, and with the AI off the page doesn't send anything. */
  setMode("ok");
  const other = ctx => assist(new Request(`${SITE}/api/assist`, { method: "POST", headers: { "content-type": "application/json", origin: "https://elsewhere.example" }, body: "{}" }), ctx);
  assert.deepEqual((await counted(other)).moved, {});
  assert.deepEqual((await counted(ctx => ask(ctx, body({ answers: { role: "<script>" } })))).moved, {});
  assert.deepEqual((await counted(ctx => ask(ctx, body({ changes: ["a", "b", "c"] })))).moved, {});
  await withEnv({ AI_OFF: "1" }, async () => assert.deepEqual((await counted(write)).moved, {}));
});

test("only numbers are kept: a date, a counter and a count, nothing about the visitor", async () => {
  /** After real calls from Spain with a goal typed, the store holds month keys, day keys, counter names and whole
      numbers. No text, no answers, no country, no address, no browser. */
  setMode("ok");
  await counted(ask);
  await counted(write);
  await counted(change);
  assert.ok(memoryCounts.mem.size > 0);
  for (const [key, { data }] of memoryCounts.mem) {
    assert.match(key, /^month\/\d{4}-\d{2}$/);
    assert.ok(!/Pineapple|bakery|Sóller|Shorter|first draft|hospitality|google|ES|IB|127\.0\.0\.1|Mozilla/.test(data), data);
    for (const [day, counts] of Object.entries(JSON.parse(data))) {
      assert.match(day, /^\d{4}-\d{2}-\d{2}$/);
      assert.equal(key, monthKey(day));
      for (const [name, value] of Object.entries(counts)) {
        assert.ok(COUNTERS.includes(name), name);
        assert.ok(Number.isInteger(value) && value > 0, `${name}: ${value}`);
      }
    }
  }
});

test("counts that arrive together all land", async () => {
  /** Blobs has no atomic add: compare-and-swap with short random waits means a burst isn't lost. */
  const store = {
    mem: new Map(),
    /** Read a key with its etag, as Blobs does. */
    async getWithMetadata(key) { const v = this.mem.get(key); return v ? { data: JSON.parse(v.data), etag: v.etag } : null; },
    /** Write only if the etag still matches (or the key is new), as Blobs does. */
    async setJSON(key, value, opts) {
      const cur = this.mem.get(key);
      if ((opts.onlyIfMatch && cur?.etag !== opts.onlyIfMatch) || (opts.onlyIfNew && cur)) return { modified: false };
      this.mem.set(key, { data: JSON.stringify(value), etag: String(Math.random()) });
      return { modified: true };
    },
  };
  const now = new Date("2026-12-11T10:00:00Z");
  const saved = await Promise.all(Array.from({ length: 12 }, (_, i) => add(store, i % 3 ? "changes" : "plans", now)));
  assert.ok(saved.every(Boolean));
  assert.deepEqual(JSON.parse(store.mem.get("month/2026-12").data), { "2026-12-11": { plans: 4, changes: 8 } });
  assert.equal(await add(store, "visitors", now), false, "only the known counters");
  assert.equal(await add(store, "situations", now), false, "the box's counters are history: nothing adds to them now");
  assert.equal(dayOf(now), "2026-12-11");
});

test("a count that fails or hangs never breaks or holds up a reply", async () => {
  /** The function never awaits a count; tally gives up quietly and never rejects. */
  const src = readFileSync(new URL("../netlify/functions/assist.mts", import.meta.url), "utf8");
  assert.match(src, /tally\(context, /);
  assert.doesNotMatch(src, /await\s+tally|tally\([^)]*\)\s*\.then|return\s+tally/, "assist.mts must not wait for a count");

  const saved = { get: memoryCounts.getWithMetadata, set: memoryCounts.setJSON };
  const logs = [];
  const warn = console.warn;
  console.warn = (...a) => logs.push(a.map(String).join(" "));
  try {
    setMode("ok");
    for (const broken of [() => new Promise(() => {}), async () => { throw new Error(`Blobs down ${SECRET}`); }]) {
      memoryCounts.getWithMetadata = broken;
      const t0 = Date.now();
      const r = await write(context());
      assert.equal(r.status, 200);
      assert.equal(JSON.parse(await r.text()).kind, "plan");
      assert.ok(Date.now() - t0 < 2000, "the reply didn't wait for the count");
    }
    assert.equal(await tally({}, "plans", { store: { getWithMetadata: () => new Promise(() => {}) }, ms: 30 }), false);
    assert.equal(await tally({}, "plans", { store: { getWithMetadata: () => { throw new Error("x"); } } }), false);
    assert.equal(await tally(undefined, "plans", { store: null, ms: 30 }).then(() => "settled"), "settled");
  } finally {
    memoryCounts.getWithMetadata = saved.get;
    memoryCounts.setJSON = saved.set;
    console.warn = warn;
  }
  for (const line of logs) assert.ok(!line.includes("Pineapple") && !line.includes("bakery"), line);
});

test("the table lists every day, with totals, and shows the box only for days that had it", () => {
  /** Days from before the plan page keep their box counts; the box's columns appear only when the days shown have
      any, so the usual table is plans, changes, capped and failed. */
  const days = dayList(4, "2026-12-01");
  assert.deepEqual(days, ["2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01"]);
  assert.deepEqual(monthsOf(days), ["2026-11", "2026-12"]);
  const old = rows(days, {
    "2026-11": { "2026-11-29": { plans: 2, situations: 5, situationsFailed: 1 }, "2026-11-30": { plans: 1, plansRefused: 3, junk: "x" } },
    "2026-12": { "2026-12-01": { situations: 4, situationsRefused: 2 } },
  });
  assert.equal(old[0].counts, null);
  assert.deepEqual(old[2].counts, { plans: 1, changes: 0, plansRefused: 3, plansFailed: 0, situations: 0, situationsRefused: 0, situationsFailed: 0 });
  const was = render(old);
  assert.match(was, /^HI AI daily counts \(live site\), 2026-11-28 to 2026-12-01, days in UTC/);
  assert.match(was, /Sat 28 Nov +· +· +· +· +· +·\n/);
  assert.match(was, /Sun 29 Nov +2 +0 +0 +0 +5 +0\/1/);
  assert.match(was, /Total +3 +0 +3 +0 +9 +2\/1/);
  assert.match(was, /Box: notes from the home page box/);

  const now = render(rows(dayList(2, "2026-12-14"), { "2026-12": { "2026-12-14": { plans: 7, changes: 2, plansFailed: 1 } } }));
  assert.match(now, /Day +Plans +Changes +Capped +Failed\n/);
  assert.match(now, /Mon 14 Dec +7 +2 +0 +1\n/);
  assert.doesNotMatch(now, /Box/);
});

test("the script reads the months through the Netlify CLI and prints them", async () => {
  /** A stand-in CLI answers blobs:get as the real one does, missing keys included. */
  const dir = mkdtempSync(join(tmpdir(), "hiai-counts-"));
  const bin = join(dir, "netlify");
  /** Run scripts/counts.mjs with the stand-in CLI and collect what it prints. */
  const run = (args, env = {}) => new Promise(resolve => execFile(process.execPath, ["scripts/counts.mjs", ...args], {
    cwd: new URL("..", import.meta.url), env: { ...process.env, NETLIFY_BIN: bin, ...env },
  }, (err, stdout, stderr) => resolve({ code: err ? err.code : 0, stdout, stderr })));
  try {
    writeFileSync(bin, `#!${process.execPath}
const [cmd, store, key] = process.argv.slice(2);
if (process.env.FAKE_SIGNED_OUT) { console.error(" ›   Error: Not logged in."); process.exit(1); }
const data = { "counts month/2026-12": { "2026-12-10": { plans: 4, changes: 1, plansFailed: 2 } } };
const hit = data[store + " " + key];
if (cmd !== "blobs:get" || !hit) { console.error(" ›   Error: Blob " + key + " does not exist in store " + store); process.exit(1); }
console.log(JSON.stringify(hit));
`);
    chmodSync(bin, 0o755);
    const ok = await run(["--days", "3", "--to", "2026-12-11"]);
    assert.equal(ok.code, 0, ok.stderr);
    assert.match(ok.stdout, /Thu 10 Dec +4 +1 +0 +2/);
    assert.match(ok.stdout, /Fri 11 Dec +· /);
    const json = await run(["--days", "1", "--to", "2026-12-10", "--json"]);
    assert.deepEqual(JSON.parse(json.stdout), [{ day: "2026-12-10", counts: { plans: 4, changes: 1, plansRefused: 0, plansFailed: 2, situations: 0, situationsRefused: 0, situationsFailed: 0 } }]);
    const preview = await run(["--days", "1", "--to", "2026-12-10", "--preview"]);
    assert.match(preview.stdout, /\(previews\)[\s\S]*Thu 10 Dec +·/);
    const out = await run(["--days", "2"], { FAKE_SIGNED_OUT: "1" });
    assert.equal(out.code, 1);
    assert.match(out.stderr, /Couldn't read the counts from Netlify: Error: Not logged in\.[\s\S]*login/);
    assert.equal((await run(["--days", "0"])).code, 2);
    assert.equal((await run(["--to", "tomorrow"])).code, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
