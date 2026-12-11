// The new engine must build exactly the prototype's plan. Loads docs/prototype.html in jsdom, ticks the same answers
// in both, and compares the plan text (what is copied and what grounds the AI) and what the AI is told about the reader.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { JSDOM } from "jsdom";
import { OPTIONS, ROLES, PLACES, MAX_SINKS, checkAnswers, buildPlan, planText, aiPrompt } from "../src/plan/engine.js";

// Deliberate content changes since the prototype, applied to it before comparing, so the test still checks
// everything else. Add a line here whenever a role, link or wording changes on purpose.
const CHANGES = [
  [`L('Your state labor department','Rules and complaints differ by state. Search for your state’s labor department.','https://www.usa.gov/state-labor-offices')`,
    `L('Your state labor office','Rules and complaints differ by state. The Department of Labor lists every state’s labor office.','https://www.dol.gov/agencies/whd/state/contacts')`],
  [`L('Fundae: free digital skills training','Free courses, including AI, on the Experiencia Fundae platform.','https://espanadigital.gob.es/medida/fundacion-estatal-para-la-formacion-en-el-empleo')`,
    `L('Fundae: free digital skills training','Free online courses for workers, job seekers and small firms on Fundae’s Experiencia Fundae platform.','https://experienciafundae.es/')`],
  // 6 Dec 2026: your skills first, AI in support (the owner's steer), so the two halves swap and are renamed.
  [`'\\n   Power up with AI: '+t[2]+'\\n   Your craft: '+t[3]+'`, `'\\n   Your skills: '+t[3]+'\\n   AI support: '+t[2]+'`],
  // 6 Dec 2026: the brand on the page is HI AI, not Say Hi AI (the owner's steer).
  [`'SAY HI AI: PLAN FOR A '`, `'HI AI: PLAN FOR A '`],
  // 8 Dec 2026: Design became Creative, covering design, art direction, copywriting and more (the owner: "add
  // creative and then specify more on the page, so design, art direction, copy writing etc"). Same tasks.
  [`{designer:'Designer',creative:`, `{designer:'Designer or creative',creative:`],
  // 11 Dec 2026: AI itself is never "a tool" (the owner's voice rule, with the We say HI AI picks): an AI app.
  [`'Monthly budget for new AI tools: '`, `'Monthly budget for new AI apps: '`],
  [`Pay for a tool only after it has saved real hours`, `Pay for an AI app only after it has saved real hours`],
];

// 9 Dec 2026: every kind of work's tasks were rewritten in the words of that work, six each with a ready prompt (the
// owner: "much more relatable, much more refined to the roles"). The prototype's role texts are retired: its ROLES
// table is swapped for roles.json's before comparing, so the test still checks the ranking, tools, guardrails, weeks,
// team plan and local help, which is what the prototype is the reference for.
const ROLES_JS = `var ROLES=${JSON.stringify(Object.fromEntries(Object.entries(ROLES).map(([k, r]) =>
  [k, { n: r.name, craft: r.craft, t: r.tasks.map(t => [t.sink, t.title, t.ai, t.craft, t.tools, t.free]) }])))};`;

// The prototype's own kinds of work. Ones added since (8 Dec 2026: Project management) have nothing there to compare
// with, so the random answers pick only from these; engine.test.mjs still builds a plan for every role.
const PROTO_ROLES = JSON.parse(fs.readFileSync(new URL("../docs/prototype.html", import.meta.url), "utf8")
  .match(/var ROLEORDER=(\[[^\]]*\])/)[1].replaceAll("'", '"'));

/* A small seeded random generator, so failures repeat. */
function rng(seed) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const some = (r, arr, max = arr.length) => arr.filter(() => r() < 0.4).slice(0, max);

/* Random but valid answers. */
function randomAnswers(r) {
  return {
    audience: pick(r, Object.keys(OPTIONS.audience)), role: pick(r, PROTO_ROLES), place: pick(r, Object.keys(PLACES)),
    tools: some(r, Object.keys(OPTIONS.tools).filter(k => k !== "none")), budget: pick(r, Object.keys(OPTIONS.budget)),
    experience: pick(r, Object.keys(OPTIONS.experience)), timeSinks: some(r, Object.keys(OPTIONS.timeSinks), MAX_SINKS),
    worries: some(r, Object.keys(OPTIONS.worries)), teamSize: pick(r, Object.keys(OPTIONS.teamSize)),
    teamMix: some(r, Object.keys(OPTIONS.teamMix)), learningHours: pick(r, Object.keys(OPTIONS.learningHours)),
    language: pick(r, Object.keys(OPTIONS.language)),
  };
}

test("the engine matches the prototype on 400 random sets of answers", () => {
  /** Guards the move from one HTML file to data files: same tasks, tools, wording, links and prompt. */
  let html = fs.readFileSync(new URL("../docs/prototype.html", import.meta.url), "utf8");
  for (const [was, now] of CHANGES) {
    assert.ok(html.includes(was), `prototype no longer has: ${was.slice(0, 60)}`);
    html = html.replace(was, now);
  }
  const from = html.indexOf("var ROLES={"), to = html.indexOf("var ROLEORDER=");
  assert.ok(from > 0 && to > from, "prototype has no ROLES table before ROLEORDER");
  html = html.slice(0, from) + ROLES_JS.replace(/<\/script/gi, "<\\/script") + "\n" + html.slice(to);
  html = html.replace("initAI();", "window.__aiPrompt=aiPrompt;initAI();");
  const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true });
  const { window } = dom;
  const doc = window.document;
  /* Tick a set of answers in the prototype and let it rebuild, as a visitor's change would. */
  const set = a => {
    const names = { aud: [a.audience], tool: a.tools, budget: [a.budget], exp: [a.experience], sink: a.timeSinks, conc: a.worries, size: [a.teamSize], mix: a.teamMix, hours: [a.learningHours] };
    for (const [name, on] of Object.entries(names)) doc.querySelectorAll(`input[name="${name}"]`).forEach(i => { i.checked = on.includes(i.value); });
    doc.getElementById("role").value = a.role;
    const loc = doc.getElementById("loc");
    loc.value = a.place;
    loc.dispatchEvent(new window.Event("change", { bubbles: true }));
  };
  try {
    const r = rng(42);
    for (let i = 0; i < 400; i++) {
      const a = checkAnswers(randomAnswers(r));
      assert.equal(a.ok, true, a.why);
      set(a.answers);
      const text = planText(buildPlan(a.answers));
      assert.equal(text, window.__txt, `plan text differs for ${JSON.stringify(a.answers)}`);
      // The rules (system) were rewritten on purpose on 6 Dec 2026 and are pinned in engine.test.mjs; what we tell
      // the AI about the reader and their plan must still match.
      const { user } = aiPrompt(a.answers, text);
      const proto = window.__aiPrompt();
      assert.equal(user, proto.slice(proto.indexOf("ABOUT THE READER\n")), `prompt differs for ${JSON.stringify(a.answers)}`);
    }
  } finally {
    window.close();
  }
});
