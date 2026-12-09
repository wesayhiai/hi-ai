// The plan engine: turns a visitor's answers into their plan.
//
// Pure data and functions (no DOM, no network), shared by the page (src/main.js) and the /api/plan function, so the
// AI-written plan is grounded in exactly the plan the visitor already sees. Answers are only ever keys from the option
// lists below, which is what lets the server reject anything it doesn't recognise. The home page box takes free text,
// but it never reaches this file: src/plan/situation.js turns it into these keys first.

import OPTIONS from "../data/options.json" with { type: "json" };
import ROLES from "../data/roles.json" with { type: "json" };
import GUARD from "../data/guardrails.json" with { type: "json" };
import LOCAL from "../data/local.json" with { type: "json" };
import COPY from "../data/plan-copy.json" with { type: "json" };
import PLATFORMS from "../data/platforms.json" with { type: "json" };

export const BRAND = "HI AI";
export { OPTIONS, ROLES, LOCAL };
export const PLACES = LOCAL.places;
export const MAX_SINKS = 4;

// A task's free way in that names a general assistant ("a free assistant", "any assistant", "Claude, ChatGPT or
// Gemini") gets links to the free assistants. Other free ways in (image tools, transcription, editor assistants) don't.
const FREE_ASSISTANT = /free assistant|any assistant|Claude, ChatGPT or Gemini/i;

/* Where to find a task's tool: the official page of the tool they own, the free assistants, or nothing. */
function taskLinks(owned, free) {
  if (owned) return PLATFORMS.tools[owned] || [];
  return FREE_ASSISTANT.test(free) ? PLATFORMS.free : [];
}

export const DEFAULTS = Object.freeze({
  audience: "person", role: "designer", place: "uk", tools: ["adobe"], budget: "0", experience: "dabbled",
  timeSinks: ["format", "drafts"], worries: ["jobs", "quality"], teamSize: "6-20", teamMix: ["new", "vet"], learningHours: "2",
  language: "en",
});

// One choice each, and the option list it must come from. language is the one the written plan comes back in.
const ONE = {
  audience: OPTIONS.audience, role: ROLES, place: PLACES, budget: OPTIONS.budget, experience: OPTIONS.experience,
  teamSize: OPTIONS.teamSize, learningHours: OPTIONS.learningHours, language: OPTIONS.language,
};

/* The best language for a visitor from their browser's list (navigator.languages), or English. Catalan before
   Spanish only if the browser puts it first. */
export function languageFor(prefs = []) {
  for (const tag of prefs) {
    const k = String(tag || "").toLowerCase().split("-")[0];
    if (Object.hasOwn(OPTIONS.language, k)) return k;
  }
  return "en";
}
// Any number of choices each.
const MANY = { tools: OPTIONS.tools, timeSinks: OPTIONS.timeSinks, worries: OPTIONS.worries, teamMix: OPTIONS.teamMix };

/* Check answers from anywhere (the page, or a stranger's POST). Every field must be present and every value a known
   key; nothing else is accepted. Lists come back in option order without repeats, so the same choices always build
   the same plan. Returns {ok: true, answers} or {ok: false, why}; why is for logs and tests, never shown to people. */
export function checkAnswers(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ok: false, why: "not an object" };
  for (const k of Object.keys(raw)) if (!Object.hasOwn(ONE, k) && !Object.hasOwn(MANY, k)) return { ok: false, why: `unknown field: ${k}` };
  const answers = {};
  for (const [k, opts] of Object.entries(ONE)) {
    const v = raw[k];
    if (typeof v !== "string" || !Object.hasOwn(opts, v)) return { ok: false, why: `bad value for ${k}` };
    answers[k] = v;
  }
  for (const [k, opts] of Object.entries(MANY)) {
    const v = raw[k];
    const keys = Object.keys(opts);
    if (!Array.isArray(v) || v.length > keys.length || v.some(x => typeof x !== "string" || !Object.hasOwn(opts, x))) {
      return { ok: false, why: `bad value for ${k}` };
    }
    answers[k] = keys.filter(x => v.includes(x));
  }
  if (answers.timeSinks.length > MAX_SINKS) return { ok: false, why: "too many time sinks" };
  return { ok: true, answers: Object.freeze(answers) };
}

/* Official help for a place. The Balearic Islands get their own links plus Spain's; EU places add the Europe-wide
   group last. */
export function localHelp(place) {
  const pm = place === "pm";
  const own = LOCAL.help[place] || LOCAL.help.other;
  const eu = ["es", "pm", "fr", "eu"].includes(place);
  const groups = pm ? [...LOCAL.help.pm.groups, ...LOCAL.help.es.groups] : [...own.groups];
  return {
    place, label: PLACES[place] || PLACES.other, eu,
    note: pm ? `${LOCAL.help.pm.note} ${LOCAL.help.es.note}` : own.note,
    groups: eu ? [...groups, LOCAL.europe] : groups,
    euNote: eu ? LOCAL.europeNote : "",
  };
}

const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
const hoursLabel = h => `${h} hour${h > 1 ? "s" : ""}`;

/* The whole plan as data. The page renders it as cards; planText() turns it into the plain text that is copied and
   that grounds the AI-written version. Expects answers that passed checkAnswers(). */
export function buildPlan(a) {
  const role = ROLES[a.role];
  const ranked = role.tasks
    .map((t, i) => ({ t, score: a.timeSinks.includes(t.sink) ? 2 : 0, i }))
    .sort((x, y) => y.score - x.score || x.i - y.i);
  const tasks = ranked.slice(0, 4).map(({ t }) => {
    const owned = a.tools.find(k => t.tools[k]);
    return { title: t.title, ai: t.ai, craft: t.craft, own: !!owned, tool: owned ? t.tools[owned] : t.free, links: taskLinks(owned, t.free), example: t.example ?? "" };
  });
  const budget = Number(a.budget);
  const guardKeys = ["quality", "disclose"];
  for (const w of a.worries) if (!guardKeys.includes(w) && GUARD[w]) guardKeys.push(w);
  const first = tasks[0].title.toLowerCase();

  const plan = {
    roleName: role.name,
    audience: a.audience,
    experience: a.experience,
    who: a.audience === "owner" ? "your business" : a.audience === "early" ? "you as you start out" : "you",
    spend: COPY.spend[budget === 0 ? "free" : budget <= 20 ? "low" : budget <= 100 ? "mid" : "high"],
    tasks,
    haveCount: tasks.filter(t => t.own).length,
    craft: role.craft,
    // The privacy guardrail links to the regulator's AI guidance for their place, where there is one.
    guardrails: guardKeys.map(k => ({ ...GUARD[k], link: k === "privacy" ? PLATFORMS.privacy[a.place] || null : null })),
    weeks: COPY.weeks[a.experience].map(([when, text]) => ({ when, text: fill(text, { task: first }) })),
    startingOut: a.audience === "early" ? COPY.startingOut : null,
    team: null,
    local: localHelp(a.place),
  };

  if (a.audience === "owner") {
    const hours = hoursLabel(Number(a.learningHours));
    const cards = [];
    if (a.teamMix.includes("new")) cards.push(COPY.team.cards.new);
    if (a.teamMix.includes("vet")) cards.push(COPY.team.cards.vet);
    if (a.teamMix.length > 1 || a.teamMix.includes("mid")) cards.push(COPY.team.cards.pair);
    plan.team = {
      size: OPTIONS.teamSize[a.teamSize],
      hours,
      hoursShort: `${a.learningHours}h/week`,
      months: COPY.team.months.map(([when, text]) => ({ when, text: fill(text, { hours }) })),
      cards: cards.map(([title, text]) => ({ title, text })),
      policy: COPY.team.policy,
      funding: COPY.team.funding,
    };
  }
  return plan;
}

/* The first link from each group of local help: what the plan itself shows. Empty for "somewhere else". */
export function localPicks(local) {
  if (local.place === "other") return [];
  return local.groups.map(g => ({ heading: g.heading, ...g.links[0] }));
}

/* The plan as plain text, for "Copy my plan" and as the AI's grounding. */
export function planText(p) {
  let t = `${BRAND.toUpperCase()}: PLAN FOR A ${p.roleName.toUpperCase()}\n${p.spend}\n\nTASKS\n`;
  p.tasks.forEach((k, i) => {
    t += `${i + 1}. ${k.title}\n   Your skills: ${k.craft}\n   AI support: ${k.ai}\n   ${k.own ? "You already have: " : "Free way in: "}${k.tool}\n`;
  });
  t += `\nSKILL TO KEEP GROWING\n${p.craft}\n`;
  t += `\nGUARDRAILS\n${p.guardrails.map(g => `- ${g.title}: ${g.text}`).join("\n")}\n`;
  t += `\nFIRST FOUR WEEKS\n${p.weeks.map(w => `${w.when}: ${w.text}`).join("\n")}\n`;
  if (p.startingOut) t += `\nBUILDING REAL SKILLS\n${p.startingOut.map(e => `- ${e}`).join("\n")}\n`;
  if (p.team) {
    t += `\nTEAM PLAN (${p.team.size}, ${p.team.hoursShort})\n${p.team.months.map(m => `${m.when}: ${m.text}`).join("\n")}\n`;
    t += `${p.team.cards.map(c => `- ${c.title}: ${c.text}`).join("\n")}\n\n${p.team.policy}\n`;
  }
  if (p.local.place === "other") t += `\nHELP NEAR YOU\n${p.local.note}\n`;
  else t += `\nHELP NEAR YOU (${p.local.label})\n${localPicks(p.local).map(x => `- ${x.title} (${x.heading}): ${x.url}`).join("\n")}\n`;
  return t;
}

const label = (opts, keys, none) => keys.map(k => opts[k]).join(", ") || none;

/* What the AI is asked. system holds the rules (the same for everyone but for the language); user holds this reader's
   answers and their plan, worded as the prototype's aiPrompt() had them. The plan it grounds on is in English; the
   written plan comes back in the reader's language. */
export function aiPrompt(a, text) {
  const code = Object.hasOwn(OPTIONS.language, a.language || "") ? a.language : "en";
  const facts = [
    `Reader is: ${OPTIONS.audience[a.audience]}`,
    `Role: ${ROLES[a.role].label}`,
    `Location: ${PLACES[a.place]}`,
    `Tools already paid for: ${label(OPTIONS.tools, a.tools, "none stated")}`,
    `Monthly budget for new AI tools: ${OPTIONS.budget[a.budget]}`,
    `Experience with AI: ${OPTIONS.experience[a.experience]}`,
    `Biggest time sinks: ${label(OPTIONS.timeSinks, a.timeSinks, "not stated")}`,
    `Worries: ${label(OPTIONS.worries, a.worries, "none stated")}`,
  ];
  if (a.audience === "owner") {
    facts.push(
      `Team size: ${OPTIONS.teamSize[a.teamSize]}`,
      `Team mix: ${label(OPTIONS.teamMix, a.teamMix, "not stated")}`,
      `Protected learning time: ${OPTIONS.learningHours[a.learningHours]}`,
    );
  }
  const system = `You are writing a free starter plan for ${BRAND}, a human-first resource: your skills first, with AI in support, never replacing people. Do not assume the reader is anxious, behind or an expert; take their level from ABOUT THE READER. Frame it as the reader’s own skills leading (their know-how, judgement and taste), sharpened first, with AI supporting them. Never lecture about humans versus AI.

The reader may know very little about AI. Write warmly, in simple everyday words, with no jargon. Speak to them as "you".

LANGUAGE: write the whole plan in ${OPTIONS.language[code]} (language code ${code}), section headings included, even though GROUNDING is in English. Keep tool, product and organisation names as they are, and keep links exactly as written.

RULES
- If GROUNDING has a HELP NEAR YOU section, point to those named sources only and add no other links, laws or legal claims. Say it is general information, not legal advice.
- Use only the tool names and features in GROUNDING. Do not invent features, prices, statistics or links. If unsure, say "check what your plan includes".
- Always make clear what stays human. Never suggest replacing a person.
- Never suggest putting private customer, health, financial or confidential data into free tools.
- Be concrete and brief. 330 words at most.

FORMAT: plain text only. Headings are lines that start with "## ". Bullets start with "- ". No other markdown.
Sections, in this order:
## Where you are now (2 sentences)
## Your first week (5 bullets, one per day, each under 25 words; on day 2 include an example instruction to type in quotes)
## A prompt to copy (one paragraph they can paste, tailored to their top task, with placeholders in [brackets])
## Watch-outs (3 bullets)
## Skills to keep building (2 bullets)
## Ask yourself in a month (one question)`;
  const user = `ABOUT THE READER\n- ${facts.join("\n- ")}\n\nGROUNDING (the plan already shown to them)\n${text}`;
  return { system, user };
}

/* A country code (from the visitor's connection or browser language) to one of our places. Spain's Balearic
   Islands come through as region IB. Anything we don't cover is "other"; the visitor can always change it. */
const EU = new Set("AT BE BG HR CY CZ DK EE FI DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI SE".split(" "));
export function placeFor(country, region = "") {
  const c = String(country || "").toUpperCase();
  if (c === "GB" || c === "UK") return "uk";
  if (c === "ES") return String(region).toUpperCase() === "IB" ? "pm" : "es";
  if (c === "FR") return "fr";
  if (c === "US") return "us";
  if (EU.has(c)) return "eu";
  return "other";
}
