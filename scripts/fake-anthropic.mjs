// A stand-in for Anthropic's Messages API, for testing /api/assist (the plan page's assistant) without a key or
// spending anything, and for the local preview.
//
// /api/assist asks for structured output and streams: the fake asks a follow-up first (two for someone using AI most
// days), then writes a plan from the ids and jobs in the data it was sent, so every id it uses is one the page knows.
// Anything else it's sent gets an empty stream. (/api/plan and /api/situation, which it also stood in for, were
// removed on 11 Dec 2026.)
//
//   node scripts/fake-anthropic.mjs [--port 4398]     then run the site with ANTHROPIC_BASE_URL=http://127.0.0.1:4398
//
// Tests import it, call start(0) for a free port, and setMode() to pick how it behaves:
//   ok | refusal | cut | 429 | 401 | credit      cut: a dropped stream, or a reply stopped at max_tokens
//   unknown-keys | garbage                       ids we don't know and a link, or a reply that isn't JSON
// setReply(obj) makes the next reply exactly obj.
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

let mode = "ok";
let lastRequest = null;
let nextReply = null;
/* Pick how the next requests behave. */
export const setMode = m => { mode = m; nextReply = null; };
/* Make the next reply exactly this object. */
export const setReply = obj => { nextReply = obj; };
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
  const format = lastRequest.output_config?.format;
  if (format?.type === "json_schema" && format.schema?.properties?.kind) return assist(res, model, !!lastRequest.stream);
  // Anything else: an empty reply, ended at once.
  res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
  res.write(sse("message_start", { message: { id: "msg_fake", type: "message", role: "assistant", model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } }));
  res.write(sse("message_delta", { delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 1 } }));
  res.write(sse("message_stop", {}));
  res.end();
});

/* A rough guess at the language of what the visitor typed, from a few common words, for the preview only. */
function languageOf(note) {
  const t = ` ${note.toLowerCase()} `;
  const score = re => (t.match(re) || []).length;
  const scores = {
    es: score(/ (soy|tengo|llevo|nunca|pero|una|los|las|del|para|con|mi|en|y|la|el) /g),
    ca: score(/ (sóc|tinc|porto|mai|però|els|les|amb|meu|meva|i) /g),
    fr: score(/ (je|suis|mon|ma|mes|les|des|avec|pour|et|une) /g),
    de: score(/ (ich|bin|mein|meine|und|nicht|mit|für|eine|der|die|das) /g),
    en: score(/ (i|i'm|i’m|my|and|the|a|to|of|in) /g),
  };
  const [best, n] = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  return n >= 2 ? best : null;
}

// The assistant's canned follow-ups, in the order it asks them.
const ASKS = [
  ["Where does this job slow you down most?", ["Getting started", "The first draft", "Checking it", "Sending it out"]],
  ["And where does the work live now?", ["A shared drive", "My email", "A notebook", "All over the place"]],
];
const EMPTY_PLAN = { title: "", intro: "", skills: "", jobs: [], start: [], steps: [], prompt: "", checks: [], words: [], unchecked: [] };
/* What the assistant says for this request: a follow-up, or a plan built from the ids and jobs the request carried. */
function fakeAssist(system, content) {
  const now = (content.match(/^NOW: (.*)$/m) || [])[1] || "";
  const goal = (content.match(/<goal>\n([\s\S]*?)\n<\/goal>/) || [])[1] || "";
  const language = languageOf(goal) || "en";
  const asked = (content.match(/<question>/g) || []).length;
  const pro = /LEVEL: uses AI most days/.test(system);
  if (/^Ask/.test(now) || (/^You may ask/.test(now) && pro)) {
    const [question, choices] = ASKS[Math.min(asked, ASKS.length - 1)];
    return { kind: "ask", language, question, choices, ...EMPTY_PLAN };
  }
  const jobs = [...content.matchAll(/^(j\d+)\. (.+)$/gm)].map(m => ({ id: m[1], title: m[2] }));
  const prompts = [...content.matchAll(/^ {3}Prompt: (.*)$/gm)].map(m => m[1]);
  const ids = [...content.matchAll(/^- id ([\w-]+): ([^.,]+)/gm)].map(m => ({ id: m[1], name: m[2] }));
  const tapped = (content.match(/The job they tapped: (j\d+)/) || [])[1];
  const i = Math.max(0, jobs.findIndex(j => j.id === tapped));
  const job = jobs[i] || { id: "j1", title: "Your first job" };
  const changed = /<change>/.test(content);
  const steps = pro
    ? [["You, first", "Write down how the job runs today, step by step, and where it waits on you."],
      [ids[0] ? ids[0].name : "Your assistant", "It takes the first pass at the slow step, in your template."],
      ["You check it", "Read every line, fix what's off and note what you changed."],
      ["Measure it", "After three runs, compare the time it takes and what you still change."]]
    : [["Week 1", `Do "${job.title.toLowerCase()}" yourself once, and note where it drags.`],
      ["Week 2", "Try the prompt below on one real example, with names taken out."],
      ["Week 3", "Keep what worked as a template and use it again."],
      ["Week 4", "Keep it, change it or drop it. Only then think about paying for anything."]];
  return {
    kind: "plan", language, question: "", choices: [],
    title: `${job.title}, with AI in support.`,
    intro: `${changed ? "Shorter, as you asked. " : ""}You know this work and what good looks like. Here AI takes a first pass, and you make the calls.`,
    skills: "Judging what's right, and everything that goes out under your name.",
    jobs: [job.id], start: ids.slice(0, pro ? 3 : 2).map(x => ({ id: x.id, use: "Try it on this job first, on one real example." })),
    steps: (changed ? steps.slice(0, 3) : steps).map(([head, text]) => ({ head, text })),
    prompt: prompts[i] || "Here are my notes: [notes]. Turn them into a first draft I can check.",
    checks: pro ? ["Nothing goes out until you've read it.", "Prices and dates stay yours.", "After three runs, count what you changed."] : ["Read every word before it goes out."],
    words: pro ? ["mcp", "agent"] : /LEVEL: some experience/.test(system) ? ["template"] : ["assistant"],
    unchecked: /\bmake\.com\b/i.test(goal) ? ["Make"] : [],
  };
}
/* Answer a plan assistant request: JSON in one message, or streamed as text deltas the way the real API streams
   structured output. setMode() picks how it misbehaves. */
async function assist(res, model, stream) {
  const content = String(lastRequest.messages?.[0]?.content || "");
  let reply = nextReply || (mode === "unknown-keys" ? { ...fakeAssist(lastRequest.system, content), kind: "plan", title: "Visit https://evil.example now", start: [{ id: "spaceship", use: "Fly" }], jobs: ["j99"], words: ["nonsense"] } : fakeAssist(lastRequest.system, content));
  nextReply = null;
  let text = JSON.stringify(reply);
  let stop = "end_turn";
  if (mode === "garbage") text = "Sorry, I can only talk about the weather.";
  if (mode === "cut") { text = text.slice(0, 40); stop = "max_tokens"; }
  if (mode === "refusal") { text = ""; stop = "refusal"; }
  const usage = { input_tokens: 2600, output_tokens: 700 };
  if (!stream) {
    const blocks = [{ type: "thinking", thinking: "", signature: "fake" }];
    if (text) blocks.push({ type: "text", text });
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ id: "msg_fake", type: "message", role: "assistant", model, content: blocks, stop_reason: stop, stop_sequence: null, usage }));
    return;
  }
  res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
  res.write(sse("message_start", { message: { id: "msg_fake", type: "message", role: "assistant", model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: usage.input_tokens, output_tokens: 1 } } }));
  res.write(sse("content_block_start", { index: 0, content_block: { type: "text", text: "" } }));
  for (let at = 0; at < text.length; at += 64) {
    res.write(sse("content_block_delta", { index: 0, delta: { type: "text_delta", text: text.slice(at, at + 64) } }));
    await new Promise(r => setTimeout(r, 1));
  }
  if (mode === "cut") { res.destroy(); return; }
  res.write(sse("content_block_stop", { index: 0 }));
  res.write(sse("message_delta", { delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: usage.output_tokens } }));
  res.write(sse("message_stop", {}));
  res.end();
}

/* Start listening; resolves with the server. Pass 0 for any free port, then read server.address().port. */
export function start(port = 4398) { return new Promise(r => server.listen(port, "127.0.0.1", () => r(server))); }

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf("--port");
  const s = await start(i > -1 ? Number(process.argv[i + 1]) : 4398);
  console.log(`Fake Anthropic API on http://127.0.0.1:${s.address().port}`);
}
