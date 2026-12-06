// /api/plan: the AI-written starter plan (it replaces the prototype's artifact-only window.claude "sample" call).
//
// GET  → {live, place}: whether written plans are on for this deploy (the page hides the button if not), and a guess
//        at where the visitor works from their connection's country, to pre-select "Where I work". Nothing is kept.
// POST → the visitor's answers as JSON (option keys only, checked against src/plan/engine.js; anything else is
//        rejected). The plan and the prompt are rebuilt here from those keys, never taken from the page, and the
//        written plan streams back as plain text. A stream that goes wrong ends with a line like [[error:busy]].
//
// Guards: Netlify's per-IP rate limit (config below), the spend meter's monthly, daily and plans-a-day caps
// (netlify/lib/meter.mjs), a small body limit, a fixed max_tokens, and same-site requests only. Answers are never
// logged or stored: logs carry only the kind of failure.
import type { Config, Context } from "@netlify/functions";
import { checkAnswers, buildPlan, planText, aiPrompt, placeFor } from "../../src/plan/engine.js";
import { settings, getClient, costUsd, errorKind, pageError } from "../lib/claude.mjs";
import { meterStore, allowed, record } from "../lib/meter.mjs";

const MAX_BODY = 4096;
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export default async (req: Request, context: Context) => {
  const cfg = settings();

  if (req.method === "GET") {
    return json({ live: cfg.live, place: placeFor(context.geo?.country?.code, context.geo?.subdivision?.code) });
  }

  // Same-site only: browsers send Origin on a POST, and other sites have no business here.
  const origin = req.headers.get("origin");
  if (origin) {
    let host = "";
    try { host = new URL(origin).host; } catch { /* a malformed Origin falls through to the mismatch below */ }
    if (host !== new URL(req.url).host) return json({ error: "invalid" }, 403);
  }
  if (!(req.headers.get("content-type") || "").startsWith("application/json")) return json({ error: "invalid" }, 415);
  const raw = await req.text();
  if (raw.length > MAX_BODY) return json({ error: "invalid" }, 413);
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { return json({ error: "invalid" }, 400); }
  const check = checkAnswers(parsed);
  if (!check.ok) {
    console.warn("Plan request rejected:", check.why);
    return json({ error: "invalid" }, 400);
  }
  if (!cfg.live) return json({ error: "off" }, 503);

  const meter = meterStore(context);
  const gate = await allowed(meter, cfg);
  if (!gate.ok) {
    console.warn("Written plans paused:", gate.why);
    return json({ error: gate.why === "meter" ? "busy" : "limit" }, 429);
  }

  const answers = check.answers;
  const { system, user } = aiPrompt(answers, planText(buildPlan(answers)));
  const client = getClient(cfg)!;
  const stream = client.messages.stream({
    model: cfg.model,
    max_tokens: cfg.maxTokens,
    output_config: { effort: cfg.effort },
    system,
    messages: [{ role: "user", content: user }],
  });
  const events = stream[Symbol.asyncIterator]();

  // Wait for the first event, so a failed call (bad key, no credit, Anthropic busy) gets a proper status, not a
  // half-started stream.
  let first: IteratorResult<any>;
  try {
    first = await events.next();
  } catch (err) {
    const kind = errorKind(err);
    console.error("Plan call failed:", kind);
    return json({ error: pageError(kind) }, kind === "rate-limited" ? 429 : 502);
  }

  // If a stream breaks we don't know what it cost, so count the most it could have: the cap stays honest.
  const worstCase = costUsd(cfg, cfg.model, { input_tokens: Math.ceil((system.length + user.length) / 3), output_tokens: cfg.maxTokens });
  const enc = new TextEncoder();
  let open = true;
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false;
      const send = (s: string) => { if (open) try { controller.enqueue(enc.encode(s)); } catch { open = false; } };
      const pass = (ev: any) => { if (ev?.type === "content_block_delta" && ev.delta?.type === "text_delta") { send(ev.delta.text); sent = true; } };
      try {
        if (!first.done) pass(first.value);
        for (let r = await events.next(); !r.done; r = await events.next()) pass(r.value);
        const msg = await stream.finalMessage();
        const outcome = msg.stop_reason === "refusal" ? "refused" : msg.stop_reason === "max_tokens" ? "cut" : "ok";
        if (outcome !== "ok") send(`\n\n[[error:${outcome}]]`);
        await record(meter, { usd: costUsd(cfg, msg.model || cfg.model, msg.usage), outcome });
      } catch (err) {
        const kind = errorKind(err);
        if (open) console.error("Plan stream failed:", kind);
        send(`\n\n[[error:${sent ? "cut" : pageError(kind)}]]`);
        await record(meter, { usd: worstCase, outcome: "failed" });
      } finally {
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
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
};

export const config: Config = {
  path: "/api/plan",
  method: ["GET", "POST"],
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
