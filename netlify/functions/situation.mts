// /api/situation: reads what a visitor typed in the home page box ("What's your situation?") and turns it into the
// plan engine's answers, so the page can show their plan straight away.
//
// POST {text} → {answers, known, understood, welcome}. Claude answers in a fixed JSON schema of option keys only
// (src/plan/situation.js), and readSituation() checks every value again here, so a key the engine doesn't know never
// reaches the page. The one free-text field, a one-line welcome, is cleaned and the page shows it with textContent.
// When this fails or is off, the page falls back to the question sheet, prefilled from its own word list.
//
// Guards, as /api/plan: Netlify's per-IP rate limit (config below), same-site only, JSON only, MAX_SITUATION
// characters, a fixed max_tokens and a short timeout, and the spend meter (its own count a day, the same money caps).
// What the visitor typed is never logged or stored: logs carry only the kind of failure.
//
// Counted (netlify/lib/counts.mjs): a number a day of situations read, turned away by the meter, and gone wrong. Only
// the numbers, never anything about the request, and the reply never waits for them.
import type { Config, Context } from "@netlify/functions";
import { placeFor, languageFor } from "../../src/plan/engine.js";
import { MAX_SITUATION, situationPrompt, situationSchema, readSituation } from "../../src/plan/situation.js";
import { settings, getClient, costUsd, errorKind, pageError } from "../lib/claude.mjs";
import { meterStore, allowed, record } from "../lib/meter.mjs";
import { tally } from "../lib/counts.mjs";
import { json, readJsonPost, acceptLanguages } from "../lib/http.mjs";

// 500 characters, even if every one arrives escaped as \uXXXX, is 3,000; the rest is the {"text": ""} around it.
const MAX_BODY = 4096;
const SCHEMA = situationSchema();
// Netlify stops a function after 10 seconds; give up on Claude well before that so the page can fall back.
const TIMEOUT_MS = 8_000;

/* The note as the visitor meant it: control characters out (line breaks stay), runs of spaces tidied. */
const tidy = (s: string) => s.replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f\u007f]/g, " ").replace(/ {2,}/g, " ").trim();

export default async (req: Request, context: Context) => {
  const cfg = settings();
  const read = await readJsonPost(req, MAX_BODY);
  if (!read.ok) return read.res;
  const body = read.body as Record<string, unknown> | null;
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).some(k => k !== "text") || typeof body.text !== "string") {
    console.warn("Situation request rejected: wrong shape");
    return json({ error: "invalid" }, 400);
  }
  if (body.text.length > MAX_SITUATION) {
    console.warn("Situation request rejected: too long");
    return json({ error: "too-long" }, 413);
  }
  const note = tidy(body.text);
  if (!note) return json({ error: "invalid" }, 400);
  if (!cfg.live) return json({ error: "off" }, 503);

  const meter = meterStore(context);
  const gate = await allowed(meter, cfg, "situation");
  if (!gate.ok) {
    console.warn("Situations paused:", gate.why);
    tally(context, "situationsRefused");
    return json({ error: gate.why === "meter" ? "busy" : "limit" }, 429);
  }

  // If the note doesn't say where they work or what language it's in, the connection's country and the browser's
  // languages fill in, as they do for the rest of the page.
  const country = context.geo?.country?.code;
  const fill = { place: country ? placeFor(country, context.geo?.subdivision?.code) : undefined, language: languageFor(acceptLanguages(req)) };
  const { system, user } = situationPrompt(note);

  let msg;
  try {
    msg = await getClient(cfg)!.messages.create({
      model: cfg.model,
      max_tokens: cfg.situationMaxTokens,
      output_config: { effort: cfg.effort, format: { type: "json_schema", schema: SCHEMA } },
      system,
      messages: [{ role: "user", content: user }],
    }, { timeout: TIMEOUT_MS, maxRetries: 0 });
  } catch (err) {
    const kind = errorKind(err);
    console.error("Situation call failed:", kind);
    tally(context, "situationsFailed");
    // A timeout or a dropped connection may still have been charged, so count the most it could have cost.
    if (kind === "no-connection") {
      const worst = costUsd(cfg, cfg.model, { input_tokens: Math.ceil((system.length + user.length) / 3), output_tokens: cfg.situationMaxTokens });
      await record(meter, { usd: worst, outcome: "failed", kind: "situation" });
    }
    return json({ error: pageError(kind) }, kind === "rate-limited" ? 429 : 502);
  }

  let raw: unknown = null;
  let outcome = msg.stop_reason === "refusal" ? "refused" : msg.stop_reason === "max_tokens" ? "cut" : "ok";
  if (outcome === "ok") {
    const text = msg.content.find(b => b.type === "text");
    try {
      raw = JSON.parse(text && text.type === "text" ? text.text : "");
    } catch {
      outcome = "unreadable";
    }
  }
  await record(meter, { usd: costUsd(cfg, msg.model || cfg.model, msg.usage), outcome, kind: "situation" });
  if (outcome !== "ok") {
    console.warn("Situation not read:", outcome);
    tally(context, "situationsFailed");
    return json({ error: outcome === "refused" ? "refused" : "error" }, 502);
  }
  const reply = readSituation(raw, fill);
  tally(context, "situations");
  return json(reply);
};

export const config: Config = {
  path: "/api/situation",
  method: ["POST"],
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
