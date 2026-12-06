// A stand-in for Anthropic's Messages API, for testing /api/plan without a key or spending anything. Streams a
// short canned plan the way the real API does (a thinking block, then text), or misbehaves on request.
//
//   node scripts/fake-anthropic.mjs [--port 4398]     then run the site with ANTHROPIC_BASE_URL=http://127.0.0.1:4398
//
// Tests import it, call start(0) for a free port, and setMode() to pick: ok | refusal | cut | 429 | 401 | credit.
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

export const PLAN = `## Where you are now
You know your craft. AI can take the repeatable parts so you have more time for it.

## Your first week
- Day 1: Pick one task from your plan.
- Day 2: Type "Turn these notes into a tidy summary" and compare.

## Ask yourself in a month
What did you do with the time you saved?`;

let mode = "ok";
let lastRequest = null;
/* Pick how the next requests behave. */
export const setMode = m => { mode = m; };
/* The last request body the fake received, to check what the function sent. */
export const last = () => lastRequest;

/* One server-sent event in the Messages streaming format. */
const sse = (type, data) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;
/* An API error in Anthropic's shape. retry-after-ms 0 keeps the SDK's one retry quick in tests. */
function fail(res, status, type, message) {
  res.writeHead(status, { "content-type": "application/json", "retry-after-ms": "0" });
  res.end(JSON.stringify({ type: "error", error: { type, message } }));
}

const server = createServer(async (req, res) => {
  let body = "";
  for await (const c of req) body += c;
  if (req.method !== "POST" || !req.url.startsWith("/v1/messages")) { res.writeHead(404); res.end(); return; }
  lastRequest = JSON.parse(body || "{}");
  if (mode === "429") return fail(res, 429, "rate_limit_error", "Too many requests");
  if (mode === "401") return fail(res, 401, "authentication_error", "invalid x-api-key");
  if (mode === "credit") return fail(res, 400, "invalid_request_error", "Your credit balance is too low to access the Anthropic API.");
  const model = lastRequest.model;
  res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
  res.write(sse("message_start", { message: { id: "msg_fake", type: "message", role: "assistant", model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1500, output_tokens: 1 } } }));
  res.write(sse("content_block_start", { index: 0, content_block: { type: "thinking", thinking: "", signature: "" } }));
  res.write(sse("content_block_delta", { index: 0, delta: { type: "signature_delta", signature: "fake" } }));
  res.write(sse("content_block_stop", { index: 0 }));
  res.write(sse("content_block_start", { index: 1, content_block: { type: "text", text: "" } }));
  const words = PLAN.match(/[^ ]+ ?|\n/g);
  const upTo = mode === "cut" ? 6 : words.length;
  for (const w of words.slice(0, upTo)) {
    res.write(sse("content_block_delta", { index: 1, delta: { type: "text_delta", text: w } }));
    await new Promise(r => setTimeout(r, 2));
  }
  if (mode === "cut") { res.destroy(); return; }
  res.write(sse("content_block_stop", { index: 1 }));
  res.write(sse("message_delta", { delta: { stop_reason: mode === "refusal" ? "refusal" : "end_turn", stop_sequence: null }, usage: { output_tokens: 400 } }));
  res.write(sse("message_stop", {}));
  res.end();
});

/* Start listening; resolves with the server. Pass 0 for any free port, then read server.address().port. */
export function start(port = 4398) { return new Promise(r => server.listen(port, "127.0.0.1", () => r(server))); }

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf("--port");
  const s = await start(i > -1 ? Number(process.argv[i + 1]) : 4398);
  console.log(`Fake Anthropic API on http://127.0.0.1:${s.address().port}`);
}
