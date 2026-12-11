// "What's your situation?": turning a visitor's own words into the plan engine's answers.
//
// Pure data and functions (no DOM, no network), shared by the pages (src/main.js, src/planpage.js), the fake Claude
// API and the weekly refresh. Since the plan page (11 Dec 2026) nothing here talks to Claude: /api/situation is gone,
// and the home page's sentence is read in the browser with guessFromText(), a small word list, then carried to the
// plan page, so it never leaves the device for this.
//
// readSituation() checks a guess before anything uses it, and cleanWelcome() a one-line welcome. Both date from when
// Claude read the box; nothing on the site calls them now, and the tests keep them honest until they're removed.

import { OPTIONS, ROLES, PLACES, MAX_SINKS, DEFAULTS, checkAnswers } from "./engine.js";

/* The most a visitor can type in the box, in UTF-16 units (what the textarea's maxlength counts). */
export const MAX_SITUATION = 500;

/* The welcome line, made safe to show: one line, no links, markup or addresses, and not too long. "" if there's
   nothing usable, and the page writes its own. */
export function cleanWelcome(v) {
  if (typeof v !== "string") return "";
  // Control characters and invisible direction marks become spaces, so nothing hidden rides along.
  let s = v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, " ").replace(/\s+/g, " ").trim();
  if (!s || /https?:|www\.|[<>@]|\.(com|org|net|io|ai)\b/i.test(s)) return "";
  if (s.length > 200) {
    const cut = s.slice(0, 200);
    const sp = cut.lastIndexOf(" ");
    s = `${(sp > 120 ? cut.slice(0, sp) : cut).replace(/[\s,;:.]+$/, "")}…`;
  }
  return s;
}

const validKey = (opts, v) => (typeof v === "string" && Object.hasOwn(opts, v) ? v : null);

/* Turn the AI's reply (or the word-list guess) into answers the engine accepts. Never trusts the reply: every value
   must be a known key, unknown fields are ignored, lists are de-duplicated and capped, team fields count only for
   owners. Anything missing comes from fill (the server's guess at place and language, or the page's current
   choices), then DEFAULTS. Returns {answers, known, understood, welcome}: known lists the fields the note itself
   gave, so the page can say what it picked up and keep its own choices for the rest. */
export function readSituation(raw, fill = {}) {
  const obj = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  // Own fields only: nothing inherited through a prototype counts as an answer.
  const r = Object.fromEntries(Object.entries(obj));
  const known = [];
  const one = (k, opts) => {
    const v = validKey(opts, r[k]);
    if (v !== null) known.push(k);
    return v;
  };
  const many = (k, opts, max = Infinity) => {
    const out = [];
    for (const x of Array.isArray(r[k]) ? r[k] : []) if (validKey(opts, x) !== null && !out.includes(x)) out.push(x);
    const kept = out.slice(0, max);
    if (kept.length) known.push(k);
    return kept;
  };
  const pick = (k, opts) => one(k, opts) ?? validKey(opts, fill[k]) ?? DEFAULTS[k];

  const audience = pick("audience", OPTIONS.audience);
  const answers = {
    audience,
    role: pick("role", ROLES),
    place: pick("place", PLACES),
    tools: many("tools", OPTIONS.tools),
    budget: DEFAULTS.budget,
    experience: pick("experience", OPTIONS.experience),
    timeSinks: many("timeSinks", OPTIONS.timeSinks, MAX_SINKS),
    worries: many("worries", OPTIONS.worries),
    teamSize: pick("teamSize", OPTIONS.teamSize),
    teamMix: many("teamMix", OPTIONS.teamMix),
    learningHours: pick("learningHours", OPTIONS.learningHours),
    language: pick("language", OPTIONS.language),
  };
  // "None of these" next to a real tool contradicts itself; the real tool wins.
  if (answers.tools.length > 1) answers.tools = answers.tools.filter(t => t !== "none");
  if (audience !== "owner") {
    for (const k of ["teamSize", "teamMix", "learningHours"]) {
      answers[k] = DEFAULTS[k];
      const i = known.indexOf(k);
      if (i > -1) known.splice(i, 1);
    }
  }
  const check = checkAnswers(answers);
  return {
    answers: check.ok ? check.answers : DEFAULTS,
    known: check.ok ? known : [],
    understood: check.ok && r.understood === true,
    welcome: cleanWelcome(r.welcome),
  };
}

/* ---------- the no-AI fallback: a word list ---------- */

// Words that point to an option. Matched at the start of a word, ignoring case and accents, so "design" also finds
// "designer" and "diseñ" finds "diseñadora". A trailing "=" means the whole word only. When two kinds of work match
// at the same place, the first listed wins: projects comes first so "gestor de proyectos" isn't finance's "gestor",
// and designer (Creative) before writer so "redactor publicitario" is a copywriter.
const ROLE_WORDS = {
  projects: ["project manag", "project lead", "project coordinat", "programme manag", "program manag", "producer", "scrum", "delivery manag", "pmo=", "jefe de proyecto", "jefa de proyecto", "gestor de proyecto", "gestora de proyecto", "cap de projecte", "chef de projet", "projektleit", "projektmanag"],
  designer: ["design", "disen", "dissen", "graphiste", "gestalter", "illustrat", "art direct", "director de arte", "directora de arte", "direction artistique", "creative direct", "creativ", "copywrit", "redactor publicit", "animat", "motion graphic", "advertis", "publicidad", "branding"],
  creative: ["photograph", "fotograf", "photographe", "video", "videograph", "filmmak", "film maker"],
  writer: ["writer", "marketing", "marketer", "content creat", "redactor", "escritor", "periodist", "journalist"],
  dev: ["developer", "programm", "coder", "software", "desarrollador", "developpeur", "entwickler", "web dev"],
  finance: ["accountant", "accounting", "bookkeep", "contable", "contabilidad", "comptab", "buchhalt", "steuerberat", "payroll", "gestor="],
  teacher: ["teacher", "trainer", "tutor", "lecturer", "profesor", "docent", "maestr", "enseignant", "lehrer", "formador"],
  trades: ["plumb", "electrician", "builder", "carpent", "joiner", "mechanic", "gardener", "decorator", "roofer", "fontaner", "electricista", "albanil", "plombier", "handwerk", "tradesperson", "tradesman"],
  hospitality: ["cafe", "cafeter", "restaurant", "bar=", "hotel", "bakery", "panader", "shop=", "retail", "tienda", "boutique", "chef=", "waiter", "camarer", "hospitality", "hosteleria", "botiga", "ferienwohnung", "holiday let", "holiday rental", "vacation rental", "alquiler vacacional", "boat charter", "yacht charter"],
  admin: ["admin", "office manager", "personal assistant", "secretar", "receptionist", "recepcion", "administrativ", "operations"],
  support: ["sales", "customer service", "customer support", "ventas", "comercial", "atencion al cliente", "call cent"],
  manager: ["manage a team", "manage people", "team lead", "line manager", "people lead", "my team", "mi equipo", "jefe de equipo", "manager", "gerente"],
};
const PLACE_WORDS = {
  pm: ["palma", "mallorca", "majorca", "menorca", "minorca", "ibiza", "eivissa", "formentera", "balear", "soller", "andratx", "pollenca", "pollensa", "alcudia", "cala ratjada", "cala rajada", "manacor", "inca=", "calvia", "magaluf", "santanyi", "valldemossa", "llucmajor", "felanitx", "mahon", "mao=", "ciutadella"],
  es: ["spain", "espana", "espanya", "madrid", "barcelona", "valencia", "sevilla", "seville", "malaga", "bilbao", "zaragoza", "alicante", "granada", "canarias", "tenerife"],
  uk: ["uk=", "united kingdom", "britain", "england", "scotland", "wales", "northern ireland", "london", "manchester", "birmingham", "glasgow", "edinburgh", "bristol", "leeds", "liverpool", "cardiff", "belfast"],
  fr: ["france", "paris", "lyon", "marseille", "toulouse", "bordeaux"],
  us: ["usa=", "united states", "america", "new york", "california", "texas", "chicago", "los angeles", "san francisco", "boston", "seattle"],
  eu: ["germany", "deutschland", "berlin", "munich", "munchen", "hamburg", "italy", "italia", "rome", "roma", "milan", "milano", "portugal", "lisbon", "lisboa", "porto", "netherlands", "amsterdam", "ireland", "dublin", "belgium", "brussels", "austria", "vienna", "sweden", "stockholm", "denmark", "copenhagen", "poland", "warsaw", "greece", "athens"],
};
const OWNER_WORDS = ["i run", "i own", "my business", "my company", "my shop", "my cafe", "my studio", "my restaurant", "small business", "my team", "my staff", "manage a team", "manage people", "employees", "team of", "mi negocio", "mi empresa", "mi equipo", "tengo un", "tengo una", "tinc un", "tinc una", "el meu negoci", "mon entreprise", "mein unternehmen", "meine firma", "ich vermiete", "founder"];
const EARLY_WORDS = ["student", "studying", "graduate", "apprentice", "intern=", "internship", "estudiant", "etudiant", "university", "uni=", "college", "first job", "starting out"];
const TOOL_WORDS = {
  adobe: ["adobe", "photoshop", "illustrator", "indesign", "premiere", "lightroom", "creative cloud", "firefly"],
  m365: ["microsoft", "office 365", "m365", "outlook", "excel", "copilot"],
  google: ["google workspace", "gmail", "google docs", "google sheets", "gemini", "g suite"],
  canva: ["canva"],
  accounting: ["xero", "quickbooks", "sage="],
  assistant: ["chatgpt plus", "chatgpt pro", "claude pro", "claude max", "gemini advanced", "copilot pro", "paid ai"],
};
const SINK_WORDS = {
  admin: ["admin", "paperwork", "papeleo", "tramites", "forms=", "scheduling", "rota="],
  drafts: ["social", "posts", "post=", "writing", "draft", "blog", "newsletter", "caption", "redes sociales", "publicacion", "escribir", "instagram", "tiktok", "xarxes socials"],
  format: ["resiz", "formatting", "layout", "redimension", "formato"],
  research: ["research", "investigac", "looking things up", "recherche"],
  comms: ["email", "e-mail", "inbox", "messages", "whatsapp", "correo", "mensajes", "correu", "mails="],
  numbers: ["invoice", "quote", "bookkeep", "accounts", "tax=", "taxes", "expenses", "spreadsheet", "factura", "presupuest", "contabilidad", "numbers"],
  customers: ["customer", "enquir", "inquir", "bookings", "reviews", "clientes", "reservas", "resena", "ressenyes", "bewertung", "same questions", "mismas preguntas"],
  learning: ["learn", "revision", "aprender", "skills"],
};
const WORRY_WORDS = {
  jobs: ["my job", "jobs=", "replace", "redundan", "nervous", "scared", "worried", "afraid", "empleo"],
  privacy: ["privacy", "personal data", "client data", "gdpr", "rgpd", "confidential", "privacidad", "datos"],
  quality: ["wrong", "mistake", "accura", "hallucinat", "errores"],
  cost: ["cost", "expensive", "afford", "price", "caro=", "precio", "coste"],
  ethics: ["copyright", "honest", "cheat", "ethic", "plagiar", "cutting corners", "derechos de autor"],
  start: ["where to start", "where to begin", "por donde empezar", "no se por donde"],
};
const NEVER_WORDS = ["never tried", "never used", "not tried", "haven't tried", "havent tried", "new to ai", "nunca he", "jamais", "noch nie"];
const WEEKLY_WORDS = ["every day", "daily", "every week", "all the time", "i use ai", "i use chatgpt", "i use claude", "i already use", "todos los dias", "cada dia", "uso la ia", "uso chatgpt"];

/* Lowercase, accents off, curly apostrophes straight: "Café" and "cafe" match the same word. */
const norm = s => String(s).normalize("NFD").replace(/\p{M}/gu, "").replace(/[’‘]/g, "'").toLowerCase();
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const compiled = new Map();
/* Where a word list first matches in the text, or -1. */
function firstAt(text, words) {
  let best = -1;
  for (const w of words) {
    let re = compiled.get(w);
    if (!re) {
      const whole = w.endsWith("=");
      const body = escRe(norm(whole ? w.slice(0, -1) : w));
      re = new RegExp(`(?<![\\p{L}\\p{N}])${body}${whole ? "(?![\\p{L}\\p{N}])" : ""}`, "u");
      compiled.set(w, re);
    }
    const i = text.search(re);
    if (i > -1 && (best === -1 || i < best)) best = i;
  }
  return best;
}
/* Every key whose words appear, in the order they first appear in the text. */
const allIn = (text, table) => Object.entries(table)
  .map(([k, words]) => [k, firstAt(text, words)]).filter(([, i]) => i > -1).sort((a, b) => a[1] - b[1]).map(([k]) => k);

/* The kinds of work some text is about (keys of roles.json), in the order they first come up: the weekly refresh
   (scripts/refresh.mjs) tags news candidates with it, using the same words the situation box reads. */
export const rolesIn = text => allIn(norm(text), ROLE_WORDS);

/* A best guess from the visitor's words, in the same shape as the AI's reply, for readSituation(). Only what the
   words clearly say; everything else stays null or empty so the page keeps its own choices. */
export function guessFromText(note) {
  const t = norm(note);
  const owner = firstAt(t, OWNER_WORDS) > -1;
  const early = firstAt(t, EARLY_WORDS) > -1;
  const role = allIn(t, ROLE_WORDS)[0] ?? null;
  const timeSinks = allIn(t, SINK_WORDS).slice(0, MAX_SINKS);
  let teamSize = null;
  const n = t.match(/(?:team of|staff of|equipo de)\s+(\d{1,4})|(\d{1,4})\s+(?:people|staff|employees|empleados|personas)/);
  if (n) {
    const size = Number(n[1] || n[2]);
    teamSize = size <= 5 ? "1-5" : size <= 20 ? "6-20" : "21-50";
  }
  return {
    understood: !!role || timeSinks.length > 0,
    audience: early ? "early" : owner ? "owner" : null,
    role,
    place: Object.entries(PLACE_WORDS).find(([, words]) => firstAt(t, words) > -1)?.[0] ?? null,
    tools: allIn(t, TOOL_WORDS),
    experience: firstAt(t, NEVER_WORDS) > -1 ? "never" : firstAt(t, WEEKLY_WORDS) > -1 ? "weekly" : null,
    timeSinks,
    worries: allIn(t, WORRY_WORDS),
    teamSize,
    teamMix: [],
    learningHours: null,
    language: null,
    welcome: "",
  };
}

/* ---------- tailoring the rest of the page ---------- */

const CREATIVE = new Set(["designer", "creative", "writer"]);

/* Which "This week in AI" world to show first (a key of stories.json's worlds). */
export function worldFor(a) {
  if (a.audience === "early") return "early";
  if (a.audience === "owner") return "business";
  if (CREATIVE.has(a.role)) return "creative";
  if (a.role === "trades" || a.role === "hospitality") return "trades";
  if (a.role === "other") return "all";
  return "office";
}

/* Which reading-list filter to show first (a key of feed.json's filters). */
export function feedFor(a) {
  if (CREATIVE.has(a.role)) return "design";
  if (a.audience === "owner") return "business";
  if (a.role === "other") return "all";
  return "skills";
}
