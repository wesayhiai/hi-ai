// /api/assist end to end against the fake Anthropic API (scripts/fake-anthropic.mjs): a whole conversation, what it
// sends Claude, the guards, every way it can fail, and that what the visitor typed never reaches a log. Nothing here
// talks to the real API.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { start, setMode, setReply, last } from "../scripts/fake-anthropic.mjs";
import { assistSchema, MAX_BODY } from "../src/plan/assist.js";

let server, handler;
const SITE = "https://hi.example";
const ctx = { geo: { country: { code: "ES" } }, deploy: { context: "deploy-preview" } };
const GOAL = "Resize one campaign for every channel without losing a day";

before(async () => {
  server = await start(0);
  process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${server.address().port}`;
  process.env.ANTHROPIC_API_KEY = "sk-ant-test";
  ({ default: handler } = await import("../netlify/functions/assist.mts"));
});
after(() => server.close());

/* A request as the plan page sends it, with any part changed. */
const body = (over = {}, answers = {}) => ({
  answers: { role: "designer", audience: "person", place: "es", budget: "20", experience: "weekly", apps: [{ key: "adobe", paid: true }, { key: "figma", paid: false }], ...answers },
  goal: GOAL, job: "", turns: [], changes: [], ...over,
});
/* A POST to /api/assist as the page sends it. */
const post = (b, headers = {}) => handler(new Request(`${SITE}/api/assist`, {
  method: "POST",
  headers: { "content-type": "application/json", origin: SITE, ...headers },
  body: typeof b === "string" ? b : JSON.stringify(b),
}), ctx);
/* The reply, read whole: the keep-alive spaces before it are fine in JSON. */
const reply = async r => JSON.parse(await r.text());

/* Run one case with some environment variables set, then put them back. */
async function withEnv(vars, fn) {
  const old = Object.fromEntries(Object.keys(vars).map(k => [k, process.env[k]]));
  Object.assign(process.env, vars);
  try { return await fn(); } finally { for (const [k, v] of Object.entries(old)) if (v === undefined) delete process.env[k]; else process.env[k] = v; }
}

test("someone using AI most weeks gets two questions, then a workflow from their own apps", async () => {
  /** The whole conversation: ask, ask, write, then a change. Each call sends only what the page holds. */
  setMode("ok");
  let r = await post(body());
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("cache-control"), "no-store");
  const q1 = await reply(r);
  assert.equal(q1.kind, "ask");
  assert.ok(q1.question && q1.choices.length >= 2);
  const sent = last();
  assert.equal(sent.model, "claude-haiku-5-5");
  assert.equal(sent.max_tokens, 2500);
  assert.equal(sent.stream, true);
  assert.equal(sent.output_config.effort, "low");
  assert.deepEqual(sent.output_config.format.schema, assistSchema());
  assert.doesNotMatch(sent.system, /Resize one campaign/, "their words are never in the system text");
  assert.match(sent.messages[0].content, new RegExp(`<goal>\\n${GOAL}\\n</goal>`));

  const q2 = await reply(await post(body({ turns: [{ q: q1.question, a: q1.choices[0] }] })));
  assert.equal(q2.kind, "ask");
  const turns = [{ q: q1.question, a: q1.choices[0] }, { q: q2.question, a: "In Figma, then Photoshop" }];
  const p = await reply(await post(body({ turns })));
  assert.equal(p.kind, "plan");
  assert.ok(p.plan.title && p.plan.steps.length >= 3);
  assert.ok(p.plan.start.length > 0, "it starts from what they have");
  assert.deepEqual(p.plan.words, ["mcp", "agent"]);
  assert.match(last().messages[0].content, /<answer>\nIn Figma, then Photoshop\n<\/answer>/);

  const c = await reply(await post(body({ turns, changes: ["Shorter please"] })));
  assert.equal(c.kind, "plan");
  assert.equal(c.plan.steps.length, 3);
  assert.match(last().messages[0].content, /<change>\nShorter please\n<\/change>/);
});

test("someone new gets one question, then four weeks", async () => {
  /** A new user's plan names one thing, in plain words. */
  setMode("ok");
  const q = await reply(await post(body({}, { experience: "never", apps: [] })));
  assert.equal(q.kind, "ask");
  const p = await reply(await post(body({ turns: [{ q: q.question, a: q.choices[0] }] }, { experience: "never", apps: [] })));
  assert.equal(p.kind, "plan");
  assert.equal(p.plan.steps[0].head, "Week 1");
  assert.deepEqual(p.plan.words, ["assistant"]);
});

test("bad requests are turned away before any call", async () => {
  /** Other sites, other content types, unknown fields, a job that isn't theirs, too many follow-ups, too big. */
  setMode("ok");
  await post(body());
  const before = last();
  for (const [b, headers, status] of [
    [body(), { origin: "https://elsewhere.example" }, 403],
    [body(), { "content-type": "text/plain" }, 415],
    [{ ...body(), extra: 1 }, {}, 400],
    [body({ job: "j9" }), {}, 400],
    [body({ turns: [{ q: "a?", a: "b" }, { q: "c?", a: "d" }, { q: "e?", a: "f" }] }), {}, 400],
    [body({ goal: "x".repeat(501) }), {}, 400],
    ["{not json", {}, 400],
    ["x".repeat(MAX_BODY + 1), {}, 413],
  ]) {
    const r = await post(b, headers);
    assert.equal(r.status, status, JSON.stringify(b).slice(0, 60));
    assert.equal((await r.json()).error, "invalid");
  }
  assert.equal(last(), before, "nothing reached the fake API");
});

test("a reply that breaks the rules is checked, not passed on", async () => {
  /** A title with a link, an id we never gave, a job that isn't theirs: the page gets "error" and keeps the plan from
      the answers alone. A good reply with one bad part loses only that part. */
  setMode("unknown-keys");
  const turns = [{ q: "Where?", a: "Figma" }, { q: "When?", a: "Mondays" }];
  assert.deepEqual(await reply(await post(body({ turns }))), { error: "error" });
  setMode("ok");
  setReply({ kind: "plan", language: "en", question: "", choices: [], title: "Campaigns in every size.", intro: "You know the brand. It costs $9 a month.",
    skills: "Your eye.", jobs: ["j1"], start: [{ id: "spaceship", use: "Fly" }], steps: [{ head: "A", text: "One." }, { head: "B", text: "Two." }],
    prompt: "", checks: [], words: [], unchecked: [] });
  const p = await reply(await post(body({ turns })));
  assert.equal(p.plan.intro, "You know the brand.");
  assert.deepEqual(p.plan.start, []);
});

test("over the spend cap or the day's count, it stops and says so, and its count is its own", async () => {
  /** The plan page then shows the plan from the answers alone. The other AI calls' counts don't stop it. */
  setMode("ok");
  for (const vars of [{ AI_MONTHLY_CAP_USD: "0" }, { AI_DAILY_ASSIST_CAP: "0" }]) {
    await withEnv(vars, async () => {
      const r = await post(body());
      assert.equal(r.status, 429, JSON.stringify(vars));
      assert.equal((await r.json()).error, "limit");
    });
  }
  // The removed /api/plan and /api/situation had caps of their own. Their variables may still be set in Netlify, and
  // they never stop the assistant.
  await withEnv({ AI_DAILY_PLAN_CAP: "0", AI_DAILY_SITUATION_CAP: "0" }, async () => {
    assert.equal((await post(body())).status, 200);
  });
});

test("with the AI off or no key, it says off", async () => {
  /** The page never shows the assistant then; this is for a stale page. */
  for (const vars of [{ AI_OFF: "1" }, { ANTHROPIC_API_KEY: "" }]) {
    await withEnv(vars, async () => {
      const r = await post(body());
      assert.equal(r.status, 503);
      assert.equal((await r.json()).error, "off");
    });
  }
});

test("refusals, cut replies and Anthropic's errors become short errors the page knows", async () => {
  /** Before the reply starts, a proper status; after, the error is the body. Never half a plan. */
  const turns = [{ q: "Where?", a: "Figma" }, { q: "When?", a: "Mondays" }];
  for (const [mode, status, error] of [
    ["refusal", 200, "refused"], ["garbage", 200, "error"], ["cut", 200, "cut"],
    ["429", 429, "busy"], ["401", 502, "error"], ["credit", 502, "error"],
  ]) {
    setMode(mode);
    const r = await post(body({ turns }));
    assert.equal(r.status, status, mode);
    assert.deepEqual(await reply(r), { error }, mode);
  }
});

test("what the visitor typed never reaches a log", async () => {
  /** Logs carry only the kind of failure, across success, rejection and every kind of failure. */
  const SECRET = "Pineapple-7731 runs a bakery in Sóller";
  const lines = [];
  const saved = {};
  for (const k of ["log", "info", "warn", "error", "debug"]) {
    saved[k] = console[k];
    console[k] = (...args) => lines.push(args.map(String).join(" "));
  }
  try {
    for (const mode of ["ok", "unknown-keys", "refusal", "garbage", "cut", "429", "401"]) {
      setMode(mode);
      await (await post(body({ goal: SECRET, turns: [{ q: "Where?", a: SECRET }] }))).text();
    }
    await (await post(body({ goal: SECRET, job: "j9" }))).text();
    await (await post({ ...body({ goal: SECRET }), extra: SECRET })).text();
  } finally {
    Object.assign(console, saved);
  }
  assert.ok(lines.length > 0, "the failures were logged");
  for (const line of lines) assert.ok(!line.includes("Pineapple") && !line.includes("bakery"), line);
});
