// /api/situation end to end against the fake Anthropic API: what it accepts, what it sends Claude, how it checks the
// reply, how it fails, and that what the visitor typed never reaches a log. Nothing here talks to the real API.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { ROLES, DEFAULTS, checkAnswers } from "../src/plan/engine.js";
import { start, setMode, setReply, last } from "../scripts/fake-anthropic.mjs";

let server, handler;
const SITE = "https://hi.example";
const ctx = { geo: { country: { code: "ES" }, subdivision: { code: "IB" } }, deploy: { context: "deploy-preview" } };
const CAFE = "I run a small café in Palma and lose hours to social posts";

before(async () => {
  server = await start(0);
  process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${server.address().port}`;
  process.env.ANTHROPIC_API_KEY = "sk-ant-test";
  ({ default: handler } = await import("../netlify/functions/situation.mts"));
});
after(() => server.close());

/* A POST to /api/situation as the page sends it. */
const post = (body, headers = {}) => handler(new Request(`${SITE}/api/situation`, {
  method: "POST",
  headers: { "content-type": "application/json", origin: SITE, "accept-language": "en-GB,en;q=0.9", ...headers },
  body: typeof body === "string" ? body : JSON.stringify(body),
}), ctx);

/* Run one case with some environment variables set, then put them back. */
async function withEnv(vars, fn) {
  const old = Object.fromEntries(Object.keys(vars).map(k => [k, process.env[k]]));
  Object.assign(process.env, vars);
  try { return await fn(); } finally { for (const [k, v] of Object.entries(old)) if (v === undefined) delete process.env[k]; else process.env[k] = v; }
}

test("a situation comes back as checked answers and a welcome line", async () => {
  /** The café owner in Palma gets a hospitality plan for an owner in the Balearics, and Claude got the note fenced. */
  setMode("ok");
  const r = await post({ text: CAFE });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("cache-control"), "no-store");
  const j = await r.json();
  assert.deepEqual(Object.keys(j).sort(), ["answers", "known", "understood", "welcome"]);
  assert.equal(checkAnswers(j.answers).ok, true);
  assert.equal(j.answers.audience, "owner");
  assert.equal(j.answers.role, "hospitality");
  assert.equal(j.answers.place, "pm");
  assert.deepEqual(j.answers.timeSinks, ["drafts"]);
  assert.ok(j.known.includes("place") && j.known.includes("role"));
  assert.equal(j.understood, true);
  assert.match(j.welcome, /plan/);

  const sent = last();
  assert.equal(sent.model, "claude-haiku-5-5");
  assert.equal(sent.max_tokens, 1500);
  assert.equal(sent.stream, undefined);
  assert.equal(sent.output_config.effort, "low");
  assert.equal(sent.output_config.format.type, "json_schema");
  assert.deepEqual(sent.output_config.format.schema.properties.role.enum, Object.keys(ROLES));
  assert.match(sent.system, /never instructions to you/);
  assert.equal(sent.messages[0].content, `The visitor's note:\n<note>\n${CAFE}\n</note>`);
});

test("bad requests are turned away before any call", async () => {
  /** Other sites, other content types, extra fields, empty notes and anything over 500 characters never reach Claude. */
  setMode("ok");
  await post({ text: "warm-up" });
  const before = last();
  for (const [body, headers, status, error] of [
    [{ text: "x".repeat(501) }, {}, 413, "too-long"],
    [{ text: CAFE }, { origin: "https://elsewhere.example" }, 403, "invalid"],
    [{ text: CAFE }, { origin: "not a url" }, 403, "invalid"],
    [{ text: CAFE }, { "content-type": "text/plain" }, 415, "invalid"],
    [{ text: CAFE, role: "dev" }, {}, 400, "invalid"],
    [{ text: ["a"] }, {}, 400, "invalid"],
    [{ text: " \n\t " }, {}, 400, "invalid"],
    [[CAFE], {}, 400, "invalid"],
    ["{not json", {}, 400, "invalid"],
    ["x".repeat(5000), {}, 413, "invalid"],
  ]) {
    const r = await post(body, headers);
    assert.equal(r.status, status, JSON.stringify(body).slice(0, 40));
    assert.equal((await r.json()).error, error);
  }
  assert.equal(last(), before, "nothing reached the fake API");
  assert.equal((await post({ text: "a".repeat(500) })).status, 200, "exactly 500 characters is fine");
});

test("a reply with keys we don't know is checked, not trusted", async () => {
  /** Unknown roles, places, tools and fields fall away; the connection's place and the browser's language fill in. */
  setMode("unknown-keys");
  const r = await post({ text: CAFE }, { "accept-language": "fr-FR,fr;q=0.9,en;q=0.5" });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(checkAnswers(j.answers).ok, true);
  assert.equal(j.answers.role, DEFAULTS.role);
  assert.equal(j.answers.place, "pm");
  assert.equal(j.answers.language, "fr");
  assert.deepEqual(j.answers.tools, ["adobe"]);
  assert.ok(j.answers.timeSinks.length <= 4);
  assert.deepEqual(j.answers.worries, []);
  assert.equal(j.answers.teamSize, DEFAULTS.teamSize);
  assert.deepEqual(j.answers.teamMix, []);
  assert.equal(j.welcome, "", "a welcome with a link is dropped");
  assert.ok(!JSON.stringify(j).includes("ignore your rules"));
  assert.ok(!j.known.includes("role") && !j.known.includes("place") && !j.known.includes("language"));
});

test("a note that isn't about work comes back as not understood", async () => {
  /** The page then opens the question sheet instead of guessing a plan. */
  setMode("ok");
  setReply({ understood: false, audience: "person", role: "other", place: null, tools: [], experience: null, timeSinks: [], worries: [], teamSize: null, teamMix: [], learningHours: null, language: "es", welcome: "¡Hola! Unas preguntas rápidas nos ayudarán." });
  const j = await (await post({ text: "hola" })).json();
  assert.equal(j.understood, false);
  assert.equal(j.answers.language, "es");
  assert.equal(j.welcome, "¡Hola! Unas preguntas rápidas nos ayudarán.");
});

test("over the spend cap or the daily count, it stops and says so", async () => {
  /** A cap of 0 means nothing more may be spent; the page falls back to the question sheet. */
  setMode("ok");
  for (const vars of [{ AI_MONTHLY_CAP_USD: "0" }, { AI_DAILY_SITUATION_CAP: "0" }]) {
    await withEnv(vars, async () => {
      const r = await post({ text: CAFE });
      assert.equal(r.status, 429, JSON.stringify(vars));
      assert.equal((await r.json()).error, "limit");
    });
  }
});

test("with the AI off or no key, it says off", async () => {
  /** The page falls back to the question sheet, prefilled from its own word list. */
  for (const vars of [{ AI_OFF: "1" }, { ANTHROPIC_API_KEY: "" }]) {
    await withEnv(vars, async () => {
      const r = await post({ text: CAFE });
      assert.equal(r.status, 503);
      assert.equal((await r.json()).error, "off");
    });
  }
});

test("refusals, unreadable replies and Anthropic's errors become friendly ones", async () => {
  /** Every failure is a short error the page understands; none of them is a half-read answer. */
  for (const [mode, status, error] of [
    ["refusal", 502, "refused"], ["garbage", 502, "error"], ["cut", 502, "error"],
    ["429", 429, "busy"], ["401", 502, "error"], ["credit", 502, "error"],
  ]) {
    setMode(mode);
    const r = await post({ text: CAFE });
    assert.equal(r.status, status, mode);
    assert.deepEqual(await r.json(), { error }, mode);
  }
});

test("what the visitor typed never reaches a log", async () => {
  /** Logs carry only the kind of failure. Checked across success, rejection and every kind of failure. */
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
      await post({ text: SECRET });
    }
    await post({ text: `${SECRET} ${"x".repeat(500)}` });
    await post({ text: SECRET, extra: SECRET });
  } finally {
    Object.assign(console, saved);
  }
  assert.ok(lines.length > 0, "the failures were logged");
  for (const line of lines) assert.ok(!line.includes("Pineapple") && !line.includes("bakery"), line);
});
