#!/usr/bin/env node
// The daily counts, as a table: plans the plan page's assistant wrote and changed each day on the live site, and how
// many of its calls were turned away by the spend cap or went wrong. Days from before the plan page also show the home
// page box (/api/situation), in columns of their own that appear only when the days shown have any. Read from Netlify Blobs (store "counts", written by netlify/lib/counts.mjs)
// through the Netlify CLI, so it uses your own Netlify sign-in. Nothing here can change the counts.
//
//   npm run counts                      the last 30 days
//   npm run counts -- --days 90         more days
//   npm run counts -- --to 2026-12-31   the days up to a date
//   npm run counts -- --preview         deploy previews and netlify dev instead of the live site
//   npm run counts -- --json            the numbers as JSON, one entry per day
//
// Needs the Netlify CLI, signed in ("netlify login", once) and run in this folder, which is linked to the wesayhiai
// project. By default it uses the copy in motion-demos, as scripts/preview.sh does (set NETLIFY_BIN to use another).
// Days run midnight to midnight UTC.

import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DEFAULT_BIN = "/Users/chrisvincent/Sites/motion-demos/node_modules/.bin/netlify";
const DAY_MS = 86_400_000;

/* The days to show, oldest first, as YYYY-MM-DD. */
export function dayList(count, to) {
  const end = Date.parse(`${to}T00:00:00Z`);
  return Array.from({ length: count }, (_, i) => new Date(end - (count - 1 - i) * DAY_MS).toISOString().slice(0, 10));
}

/* The months those days fall in, as YYYY-MM. */
export const monthsOf = days => [...new Set(days.map(d => d.slice(0, 7)))];

const n = v => (Number.isInteger(v) && v > 0 ? v : 0);

// Every counter the table reads: today's (netlify/lib/counts.mjs) and the box's, kept on days before the plan page.
const KEYS = ["plans", "changes", "plansRefused", "plansFailed", "situations", "situationsRefused", "situationsFailed"];
const BOX = ["situations", "situationsRefused", "situationsFailed"];

/* One row a day from the month records: null where nothing was counted that day. */
export function rows(days, months) {
  return days.map(day => {
    const c = months[day.slice(0, 7)]?.[day];
    if (!c || typeof c !== "object") return { day, counts: null };
    return { day, counts: Object.fromEntries(KEYS.map(k => [k, n(c[k])])) };
  });
}

/* The table as text. The box's columns show only when the days shown have any of its counts. */
export function render(list, { store = "counts" } = {}) {
  const fmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const label = day => fmt.format(new Date(`${day}T00:00:00Z`)).replace(",", "");
  const total = Object.fromEntries(KEYS.map(k => [k, 0]));
  for (const { counts: c } of list) if (c) for (const k of KEYS) total[k] += c[k];
  const box = BOX.some(k => total[k] > 0);
  const head = ["Day", "Plans", "Changes", "Capped", "Failed", ...(box ? ["Box", "Box capped/failed"] : [])];
  const cells = c => [c.plans, c.changes, c.plansRefused, c.plansFailed, ...(box ? [c.situations, `${c.situationsRefused}/${c.situationsFailed}`] : [])];
  const body = list.map(({ day, counts: c }) => (c ? [label(day), ...cells(c)] : [label(day), ...head.slice(1).map(() => "·")]));
  const table = [head, ...body, ["Total", ...cells(total)]].map(r => r.map(String));
  const widths = head.map((_, i) => Math.max(...table.map(r => r[i].length)));
  const line = r => r.map((cell, i) => (i ? cell.padStart(widths[i] + 3) : cell.padEnd(widths[i]))).join("");
  const first = list[0]?.day, last = list.at(-1)?.day;
  return [
    `HI AI daily counts (${store === "counts" ? "live site" : "previews"}), ${first} to ${last}, days in UTC`,
    "",
    line(table[0]),
    ...table.slice(1, -1).map(line),
    "-".repeat(line(table[0]).length),
    line(table.at(-1)),
    "",
    "Plans: plans the assistant wrote. Changes: plans it rewrote when asked. Before the plan page went live, Plans were",
    "the written starter plans (/api/plan).",
    "Capped: calls turned away by the spend cap. Failed: calls to Claude that went wrong, or the visitor left. These count",
    "calls, and a plan takes up to five. ·: nothing counted that day (nobody asked, or before counting began).",
    ...(box ? ["Box: notes from the home page box read by Claude (/api/situation), before the plan page went live."] : []),
    "Netlify's per-IP rate limit answers before our functions run, so those requests aren't here.",
  ].join("\n");
}

/* One month's record from Blobs through the Netlify CLI: {} when there isn't one yet. */
function fetchMonth(bin, store, month) {
  return new Promise((resolve, reject) => {
    execFile(bin, ["blobs:get", store, `month/${month}`], { cwd: ROOT, timeout: 60_000, maxBuffer: 1 << 20 }, (err, stdout, stderr) => {
      if (err) {
        if (/does not exist/i.test(String(stderr))) return resolve({});
        return reject(new Error(String(stderr || err.message).replace(/\s*›\s*/g, " ").trim()));
      }
      try { resolve(JSON.parse(stdout)); }
      catch { reject(new Error(`month/${month} isn't readable JSON`)); }
    });
  });
}

function args(argv) {
  const o = { days: 30, to: new Date().toISOString().slice(0, 10), store: "counts", json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--days") o.days = Number(argv[++i]);
    else if (a === "--to") o.to = argv[++i];
    else if (a === "--preview") o.store = "counts-preview";
    else if (a === "--json") o.json = true;
    else throw new Error(`Unknown option ${a}. Try --days 30, --to 2026-12-31, --preview or --json.`);
  }
  if (!Number.isInteger(o.days) || o.days < 1 || o.days > 400) throw new Error("--days takes a whole number from 1 to 400.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.to || "") || Number.isNaN(Date.parse(`${o.to}T00:00:00Z`))) throw new Error("--to takes a date like 2026-12-31.");
  return o;
}

async function main() {
  let o;
  try { o = args(process.argv.slice(2)); } catch (err) { console.error(err.message); process.exit(2); }
  const bin = process.env.NETLIFY_BIN || (existsSync(DEFAULT_BIN) ? DEFAULT_BIN : "netlify");
  const days = dayList(o.days, o.to);
  const months = {};
  try {
    for (const m of monthsOf(days)) months[m] = await fetchMonth(bin, o.store, m);
  } catch (err) {
    console.error(`Couldn't read the counts from Netlify: ${err.message}`);
    console.error(`Sign in once with "${bin} login", and run this from the hi-ai folder (it's linked to the wesayhiai project).`);
    process.exit(1);
  }
  const list = rows(days, months);
  console.log(o.json ? JSON.stringify(list, null, 1) : render(list, { store: o.store }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
