// /api/assist: the plan assistant on the /plan/ page (src/planpage.js, src/plan/assist.js).
//
// POST { answers, goal, job, turns, changes } → { kind: "ask", language, question, choices } or
//      { kind: "plan", language, plan }, or { error } when it can't help (the page keeps the plan from the answers alone).
// The page sends its four answers, the visitor's goal, and any follow-ups so far with their answers; the server builds
// everything the assistant may use from our checked lists (grounding()), never from the page, and checks the reply
// again (readAssist()) before it leaves. A plan takes five calls at most: one or two follow-ups, the plan, two changes;
// the request's shape enforces it (checkAssistRequest()).
//
// The reply is JSON, sent at the end. While Claude works the response carries a space every couple of seconds (JSON
// allows leading whitespace), so the connection stays open on a slow write. A visitor who leaves stops the call.
//
// Guards: Netlify's per-IP rate limit (config below), same-site only, JSON only, an 8 KB body, a fixed max_tokens and
// a time limit, and the spend meter (its own count a day, and the money caps). What the visitor typed is never logged
// or stored: logs carry only the kind of failure.
//
// Counted (netlify/lib/counts.mjs): a number a day of plans written, plans changed, and calls turned away by the meter
// or gone wrong. Only the numbers, never anything about the request, and the reply never waits for them.
import type { Config, Context } from "@netlify/functions";
import { MAX_BODY, checkAssistRequest, stage, grounding, assistPrompt, assistSchema, readAssist } from "../../src/plan/assist.js";
import { settings, getClient, costUsd, errorKind, pageError } from "../lib/claude.mjs";
import { meterStore, allowed, record } from "../lib/meter.mjs";
import { tally } from "../lib/counts.mjs";
import { json, readJsonPost } from "../lib/http.mjs";

const SCHEMA = assistSchema();
// Give up on Claude after this long; the page shows the plan from the answers alone.
const GIVE_UP_MS = 25_000;
// A space this often while Claude works.
const BEAT_MS = 2_000;

export default async (req: Request, context: Context) => {
  const cfg = settings();
  const read = await readJsonPost(req, MAX_BODY);
  if (!read.ok) return read.res;
  const check = checkAssistRequest(read.body);
  if (!check.ok) {
    console.warn("Assist request rejected:", check.why);
    return json({ error: "invalid" }, 400);
  }
  if (!cfg.live) return json({ error: "off" }, 503);

  const meter = meterStore(context);
  const gate = await allowed(meter, cfg, "assist");
  if (!gate.ok) {
    console.warn("Plan assistant paused:", gate.why);
    tally(context, "plansRefused");
    return json({ error: gate.why === "meter" ? "busy" : "limit" }, 429);
  }

  const r = check.req;
  const st = stage(r);
  const g = grounding(r);
  const { system, user } = assistPrompt(r, g);
  const stream = getClient(cfg)!.messages.stream({
    model: cfg.model,
    max_tokens: cfg.assistMaxTokens,
    output_config: { effort: cfg.effort, format: { type: "json_schema", schema: SCHEMA } },
    system,
    messages: [{ role: "user", content: user }],
  }, { timeout: GIVE_UP_MS, maxRetries: 0 });
  const events = stream[Symbol.asyncIterator]();

  // Wait for the first event, so a failed call (bad key, no credit, Anthropic busy) gets a proper status.
  let first: IteratorResult<unknown>;
  try {
    first = await events.next();
  } catch (err) {
    const kind = errorKind(err);
    console.error("Assist call failed:", kind);
    tally(context, "plansFailed");
    return json({ error: pageError(kind) }, kind === "rate-limited" ? 429 : 502);
  }

  // If the call breaks we don't know what it cost, so count the most it could have: the cap stays honest.
  const worstCase = costUsd(cfg, cfg.model, { input_tokens: Math.ceil((system.length + user.length) / 3), output_tokens: cfg.assistMaxTokens });
  const enc = new TextEncoder();
  let open = true;
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (s: string) => { if (open) try { controller.enqueue(enc.encode(s)); } catch { open = false; } };
      const beat = setInterval(() => send(" "), BEAT_MS);
      try {
        if (!first.done) for (let e = await events.next(); !e.done; e = await events.next()) { /* the reply is read whole below */ }
        const msg = await stream.finalMessage();
        let outcome = msg.stop_reason === "refusal" ? "refused" : msg.stop_reason === "max_tokens" ? "cut" : "ok";
        let reply = null;
        if (outcome === "ok") {
          const text = msg.content.find(b => b.type === "text");
          try {
            reply = readAssist(JSON.parse(text && text.type === "text" ? text.text : ""), g, st);
          } catch {
            reply = null;
          }
          if (!reply) outcome = "unreadable";
        }
        await record(meter, { usd: costUsd(cfg, msg.model || cfg.model, msg.usage), outcome, kind: "assist" });
        if (outcome !== "ok") console.warn("Assist reply not used:", outcome);
        // A plan written counts; a follow-up question doesn't.
        if (!reply) tally(context, "plansFailed");
        else if (reply.kind === "plan") tally(context, r.changes.length ? "changes" : "plans");
        send(JSON.stringify(reply ?? { error: outcome === "refused" ? "refused" : outcome === "cut" ? "cut" : "error" }));
      } catch (err) {
        const kind = errorKind(err);
        if (open) console.error("Assist stream failed:", kind);
        tally(context, "plansFailed");
        await record(meter, { usd: worstCase, outcome: "failed", kind: "assist" });
        // The reply had started, so it stopped part way: the page offers to try again.
        send(JSON.stringify({ error: "cut" }));
      } finally {
        clearInterval(beat);
        if (open) { open = false; controller.close(); }
      }
    },
    cancel() {
      // The visitor left or the connection dropped: stop paying for words nobody will read.
      open = false;
      stream.abort();
    },
  });
  return new Response(body, {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
};

export const config: Config = {
  path: "/api/assist",
  method: ["POST"],
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
