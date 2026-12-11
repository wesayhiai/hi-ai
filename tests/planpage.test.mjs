// The plan page (/plan/, src/planpage.js, 11 Dec 2026): built like the other pages, every question buttons, and the
// page script driven in jsdom against a stand-in /api/assist: the sentence from the home page's card, the plan from the
// answers alone, the conversation, a change, and the assistant's words only ever as text.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { JSDOM } from "jsdom";
import { planFrom } from "../scripts/pages.mjs";
import { applyEdition } from "../scripts/editions.mjs";
import EDITIONS from "../src/data/editions.json" with { type: "json" };
import { WORK } from "../src/work.js";
import {
  PLAN_PATH, PLAN_SECTIONS, CARRY_KEY, planHref, planLanding, planSections, rulesHtml, engineAnswers, picksFrom, appsIn,
  planFacts, renderWritten, writtenText, mountPlanPage,
} from "../src/planpage.js";
import { checkAssistRequest } from "../src/plan/assist.js";

const read = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const src = read("index.html");

test("the plan page: a landing, its sections and its stubs, on the site and each edition", () => {
  /** Built from index.html like every page, with one h1, its own title, and the edition's place picked. */
  const pages = [["", planFrom(src)], ...Object.entries(EDITIONS.editions).map(([ek, ed]) => [ek, planFrom(applyEdition(src, ek, ed), { key: ek, name: ed.name, place: ed.place })])];
  for (const [ek, h] of pages) {
    assert.ok(fs.existsSync(new URL(`../${ek ? `${ek}/` : ""}${PLAN_PATH}/index.html`, import.meta.url)), `${ek} stub`);
    assert.equal([...h.matchAll(/<h1[ >]/g)].length, 1, `${ek}: one h1`);
    assert.match(h, /<html lang="en"[^>]* data-page="plan">/);
    assert.ok(h.includes(`<title>Your free plan | HI AI${ek ? ` ${EDITIONS.editions[ek].name}` : ""}</title>`), `${ek}: title`);
    for (const [id] of PLAN_SECTIONS) assert.ok(h.includes(` id="${id}"`), `${ek}: #${id}`);
    const ids = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], `${ek}: repeated ids`);
    assert.ok(!h.includes('id="ov"') && !h.includes('id="aisec"'), `${ek}: no sheet, no old plan`);
  }
  const mallorca = pages.find(([ek]) => ek === "mallorca")?.[1];
  if (mallorca) assert.match(mallorca, /id="plPlace-pm" value="pm" checked>/);
  assert.equal(planHref(), "/plan/");
  assert.equal(planHref("mallorca"), "/mallorca/plan/");
});

test("every question is buttons: no dropdowns on the plan page or Your apps", () => {
  /** The owner: "the drop down is confusing". The work uses the pills' own words. */
  const h = planFrom(src);
  assert.doesNotMatch(planSections() + planLanding(""), /<select/);
  const works = [...planSections().matchAll(/name="plWork" id="plWork-([\w-]+)"/g)].map(m => m[1]);
  assert.deepEqual(works, [...Object.keys(WORK), "other"]);
  for (const [k, w] of Object.entries(WORK)) assert.ok(h.includes(`<span>${w.chip.replace(/&/g, "&amp;")}</span>`), k);
  assert.match(planSections(), /Not yet, or once or twice[\s\S]*Now and then, for a few things[\s\S]*Most weeks, in my work/);
  assert.doesNotMatch(planSections() + planLanding(""), /\b(Novice|Beginner|Expert)\b/);
});

test("the words follow the tone rules", () => {
  /** Your skills lead; AI is never "a tool"; no servant words, no coach, no plain English. */
  const all = planSections() + planLanding("") + read("src/planpage.js").match(/const AI_SAID = \{[\s\S]*?\n\};\nconst NOTE = \{[\s\S]*?\n\};/)[0];
  const words = all.replace(/<[^>]+>/g, " ");
  assert.doesNotMatch(words, /\btools?\b|\bcoach|put AI to work|plain English|harness|leverage|supercharg|unlock|\bboost|journey|seamless|effortless|teammate|sidekick|grunt work|resting/i);
  assert.match(words, /built on what you already do well/, "the heading shows it rather than announcing it (tone session, 11 Dec 2026)");
  assert.doesNotMatch(words, /your skills lead/i);
});

test("nothing breaks the strict CSP, and new tabs are safe", () => {
  /** No inline scripts, styles or handlers in anything the page or the plan writes. */
  const a = engineAnswers({ role: "hospitality", audience: "owner", place: "pm", budget: "20", experience: "never", apps: [{ key: "google", paid: true }], goal: "social posts", teamSize: "1-5" });
  const html = planSections() + planLanding("") + rulesHtml(a).html;
  assert.doesNotMatch(html, /<script| style=| on[a-z]+=/i);
  for (const [, attrs] of html.matchAll(/<a ([^>]*target="_blank"[^>]*)>/g)) assert.match(attrs, /rel="noopener noreferrer"/);
});

test("the sentence from the home page's card is read here, on the device", () => {
  /** The café owner in Palma: their work, that they run it, where, and the apps they named. */
  assert.deepEqual(picksFrom("I run a small café in Palma and lose hours to social posts"), { role: "hospitality", audience: "owner", experience: "", apps: [], place: "pm" });
  assert.deepEqual(appsIn("I use Figma, ChatGPT, gmail and Photoshop; Claude too"), ["google", "adobe", "figma", "chatgpt", "claude"]);
  assert.deepEqual(appsIn("I googled it"), [], "a word inside a word isn't an app");
  const page = read("src/planpage.js") + read("src/main.js");
  assert.doesNotMatch(page, /localStorage|document\.cookie|sendBeacon/);
  assert.deepEqual([...read("src/planpage.js").matchAll(/fetch\("([^"]+)"/g)].map(m => m[1]), ["/api/assist"], "the plan page calls nothing else");
});

/* ---------- the page script, in jsdom ---------- */

let dom, calls, replies;
/* A fresh plan page with the stand-in API. carried: the home card's sentence, if any. */
function load({ carried = "", work = "", place = "" } = {}) {
  dom = new JSDOM(planFrom(src), { url: "https://hi.example/plan/" });
  const w = dom.window;
  w.HTMLElement.prototype.scrollIntoView = () => {};
  globalThis.document = w.document;
  globalThis.sessionStorage = w.sessionStorage;
  if (carried) w.sessionStorage.setItem(CARRY_KEY, carried);
  calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) });
    const r = replies.shift() ?? { error: "error" };
    return { ok: !r.error, status: r.error ? 502 : 200, text: async () => `   ${JSON.stringify(r)}` };
  };
  return mountPlanPage({ work, place, links: { apps: "/your-apps/", local: "/near-you/", howItWorks: "/how-it-works/" }, copy: () => {} });
}
const $ = id => document.getElementById(id);
const tap = id => { $(id).checked = true; $(id).dispatchEvent(new dom.window.Event("change", { bubbles: true })); };
const submit = form => form.dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true }));
const settle = () => new Promise(r => setTimeout(r, 0));
const ASK = { kind: "ask", language: "en", question: "Where does it slow you down?", choices: ["Writing", "Photos"] };
const plan = (over = {}) => ({ kind: "plan", language: "en", plan: { title: "Weekly posts that sound like your café.", intro: "You know your regulars.", skills: "Your voice.", jobs: ["j1"], start: [], steps: [{ head: "Week 1", text: "One post." }, { head: "Week 2", text: "Two posts." }], prompt: "Write a post about [dish].", checks: ["Read it first."], words: ["assistant"], unchecked: [], ...over } });

beforeEach(() => { replies = []; });

test("the card's sentence fills the page, and is gone from the visit once read", () => {
  /** sessionStorage, never the address; read once, so a reload starts clean. */
  load({ carried: "I run a small café in Palma and lose hours to social posts" });
  assert.equal($("plWork-hospitality").checked, true);
  assert.equal($("plAud-owner").checked, true);
  assert.equal($("plPlace-pm").checked, true);
  assert.equal($("plWhere").textContent, "Working in Spain: Balearic Islands");
  assert.equal($("plGoal").value, "I run a small café in Palma and lose hours to social posts");
  assert.match($("plFrom").textContent, /From your sentence/);
  assert.equal(sessionStorage.getItem(CARRY_KEY), null);
  assert.equal($("plTeam").hidden, false, "owners say their team's size");
  assert.ok($("plIdeas").querySelectorAll("[data-job]").length > 0, "ideas for their work");
});

test("it asks for the work and the AI use first, and a paid tick needs the app ticked", () => {
  /** Nothing is sent until the answers are there. */
  load();
  submit($("plForm"));
  assert.equal($("plSaid").textContent, "Pick your work first.");
  tap("plWork-designer");
  submit($("plForm"));
  assert.equal($("plSaid").textContent, "Pick how much you use AI now.");
  assert.equal(calls.length, 0);
  assert.equal($("pl-pay-google").disabled, true);
  tap("pl-app-google");
  assert.equal($("pl-pay-google").disabled, false);
});

test("with the assistant off, the plan from the answers alone, and no call", async () => {
  /** The page never waits on the assistant: this plan is there at once either way. */
  const page = load({ work: "hospitality", place: "pm" });
  page.setLive(false);
  tap("plExp-never");
  submit($("plForm"));
  await settle();
  assert.equal($("pl-out").hidden, false);
  assert.equal($("plChat").hidden, true);
  assert.match($("plOut").textContent, /Your jobs, taken further with AI/);
  assert.match($("plOut").innerHTML, /href="\/your-apps\/"/, "it ends with the Your apps card");
  assert.equal(calls.length, 0);
});

test("the conversation: a question with tap answers, then the plan in place of the first one, then a change", async () => {
  /** Each call carries the answers, the goal and the follow-ups so far, and checks out on the server's rules. */
  load({ work: "hospitality", place: "pm" });
  tap("plExp-never");
  tap("pl-app-google");
  tap("pl-pay-google");
  $("plIdeas").querySelector('[data-job="j1"]').click();
  replies = [ASK, plan(), plan({ title: "Shorter, as you asked." })];
  submit($("plForm"));
  await settle();
  assert.equal(calls[0].url, "/api/assist");
  const first = calls[0].body;
  assert.equal(first.job, "j1");
  assert.ok(first.goal.length > 0, "the idea filled the goal");
  assert.deepEqual(first.answers.apps, [{ key: "google", paid: true }]);
  assert.equal(checkAssistRequest(first).ok, true, "the page sends what the server accepts");
  assert.match($("plOut").textContent, /Your jobs, taken further with AI/, "the plan from the answers alone shows while it asks");
  assert.equal($("plQ").hidden, false);
  assert.deepEqual([...$("plChoices").querySelectorAll("button")].map(b => b.textContent), ["Writing", "Photos"]);

  $("plChoices").querySelector("button").click();
  await settle();
  assert.deepEqual(calls[1].body.turns, [{ q: ASK.question, a: "Writing" }]);
  assert.equal($("plOut").querySelector(".pltitle").textContent, "Weekly posts that sound like your café.");
  assert.equal($("plRulesWrap").hidden, false, "the plan from the answers alone, behind a fold");
  assert.match($("plRules").textContent, /Your jobs, taken further with AI/);
  assert.equal($("plChange").hidden, false);
  assert.ok($("plOut").querySelectorAll(".plsteps li").length === 2);

  $("plChangeText").value = "Shorter";
  submit($("plChangeForm"));
  await settle();
  assert.deepEqual(calls[2].body.changes, ["Shorter"]);
  assert.equal($("plOut").querySelector(".pltitle").textContent, "Shorter, as you asked.");
  assert.match($("plChangeSaid").textContent, /One more change/);
});

test("when the assistant can't help, the page says so and keeps the plan from the answers", async () => {
  /** A failed change is dropped, so the next try sends one change, not two. */
  load({ work: "designer" });
  tap("plExp-weekly");
  replies = [{ error: "limit" }];
  submit($("plForm"));
  await settle();
  assert.match($("plChatSaid").textContent, /all the written plans we can do today/);
  assert.match($("plOut").textContent, /Your jobs, taken further with AI/);
});

test("the assistant's words are only ever text, in the language it wrote", () => {
  /** Markup in a reply shows as characters and makes nothing: no element, no handler. */
  load();
  const req = checkAssistRequest({ answers: { role: "designer", audience: "person", place: "es", budget: "0", experience: "dabbled", apps: [{ key: "adobe", paid: true }] }, goal: "", job: "", turns: [], changes: [] }).req;
  const f = planFacts(req);
  const have = [...f.ids][0];
  const evil = '<img src=x onerror="alert(1)">';
  const reply = plan({ title: evil, intro: evil, skills: evil, start: [{ id: have, use: evil }], steps: [{ head: evil, text: evil }, { head: "B", text: "C" }], prompt: evil, checks: [evil], unchecked: [evil] });
  reply.language = "es";
  const root = document.createElement("div");
  renderWritten(root, reply, f, { apps: "/your-apps/" });
  assert.equal(root.querySelector("img"), null);
  assert.equal(root.querySelector(".pltitle").textContent, evil);
  assert.equal(root.querySelector(".pltitle").lang, "es");
  assert.ok(root.querySelectorAll(".yat").length === 1, "the tile for what they have, from our lists");
  assert.match(root.querySelector(".yat").textContent, /Checked|checked/);
  const text = writtenText(reply.plan, f);
  assert.match(text, /^HI AI: YOUR PLAN/);
  assert.match(text, /https:\/\//, "the copied plan keeps our sources");
});
