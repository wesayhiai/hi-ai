// /api/status, the on-load check that says whether the plan assistant is on and guesses where the visitor works.
// (Until 11 Dec 2026 this file also tested /api/plan, which the plan page's /api/assist replaced; assist-api.test.mjs
// covers that.) Nothing here talks to the real API or spends money.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

let status, assistConfig, statusConfig;
const SITE = "https://hi.example";
const ctx = { geo: { country: { code: "ES" }, subdivision: { code: "IB" } }, deploy: { context: "deploy-preview" } };

before(async () => {
  process.env.ANTHROPIC_API_KEY = "sk-ant-test";
  ({ config: assistConfig } = await import("../netlify/functions/assist.mts"));
  ({ default: status, config: statusConfig } = await import("../netlify/functions/status.mts"));
});

/* Run one case with some environment variables set, then put them back. */
async function withEnv(vars, fn) {
  const old = Object.fromEntries(Object.keys(vars).map(k => [k, process.env[k]]));
  Object.assign(process.env, vars);
  try { return await fn(); } finally { for (const [k, v] of Object.entries(old)) if (v === undefined) delete process.env[k]; else process.env[k] = v; }
}

/* GET /api/status, as every page asks it on load. */
const askStatus = () => status(new Request(`${SITE}/api/status`), ctx);

test("GET /api/status says the assistant is on and guesses the place", async () => {
  /** The plan page calls the assistant only when live, and pre-selects the Balearics for a visitor there. */
  const r = await askStatus();
  assert.deepEqual(await r.json(), { live: true, place: "pm" });
  assert.equal(r.headers.get("cache-control"), "no-store");
});

test("with no key, or switched off, the assistant is off", async () => {
  /** AI_OFF=1 or no ANTHROPIC_API_KEY: every page hears "not live" and never calls Claude. */
  await withEnv({ AI_OFF: "1" }, async () => assert.equal((await (await askStatus()).json()).live, false));
  await withEnv({ ANTHROPIC_API_KEY: "" }, async () => assert.equal((await (await askStatus()).json()).live, false));
});

test("page views never use up the assistant's limit", async () => {
  /** Netlify counts a rate limit per function. While the on-load check was GET /api/plan, ten page views in a
      minute used up a visitor's plan requests (live, 9 Dec 2026). So the check is its own function, with its own
      path and a looser limit, and the assistant takes POSTs only. */
  assert.deepEqual(assistConfig.method, ["POST"]);
  assert.equal(assistConfig.rateLimit.windowLimit, 10);
  assert.equal(statusConfig.path, "/api/status");
  assert.notEqual(statusConfig.path, assistConfig.path);
  assert.deepEqual(statusConfig.method, ["GET"]);
  assert.ok(statusConfig.rateLimit.windowLimit >= 60, "a visitor clicking around must never hit it");
  const page = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(page, /fetch\("\/api\/status"/);
});

test("/api/plan and /api/situation are gone, and no page calls them", () => {
  /** The owner said yes to removing them on 11 Dec 2026: no page had called them since the plan page. A call to
      either now gets an error from Netlify (405 under netlify dev), with no function behind it to spend anything. */
  for (const f of ["plan.mts", "situation.mts"]) assert.ok(!existsSync(new URL(`../netlify/functions/${f}`, import.meta.url)), f);
  for (const f of ["src/main.js", "src/planpage.js", "src/yourapps.js", "src/work.js"]) {
    const src = readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
    assert.doesNotMatch(src, /\/api\/(plan|situation)\b/, f);
  }
});
