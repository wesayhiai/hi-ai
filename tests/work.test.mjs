// A page for each kind of work (src/data/work.json, src/work.js, 8 Dec 2026, the owner: "just need an industry and
// there is an industry specific page, best tools, news, guard rails etc"), and the quick start that opens under the
// headline when someone picks theirs. These check every kind of work has its page and its words, the pages are
// complete, and the quick start opens only when someone picks, so nothing moves while the home page loads.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { workFrom } from "../scripts/pages.mjs";
import { applyEdition } from "../scripts/editions.mjs";
import { WORK, WORK_SECTIONS, workHref, workTools, kitHtml, roleTools } from "../src/work.js";
import ROLES from "../src/data/roles.json" with { type: "json" };
import GUARD from "../src/data/guardrails.json" with { type: "json" };
import ISSUE from "../src/data/stories.json" with { type: "json" };
import TOOLS from "../src/data/tools.json" with { type: "json" };
import EDITIONS from "../src/data/editions.json" with { type: "json" };

const read = p => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const src = read("index.html");
const KINDS = Object.entries(WORK);

test("every kind of work but 'Something else' has a page, in the order of the chips and with their words", () => {
  /** A chip without a page would lead nowhere, and a page whose name differs from its chip reads as a mistake. */
  assert.deepEqual(KINDS.map(([k]) => k), Object.keys(ROLES).filter(k => k !== "other"));
  const chips = [...src.matchAll(/<button type="button" data-work="([\w-]+)" aria-pressed="false">([^<]*)<\/button>/g)].map(m => [m[1], m[2]]);
  assert.deepEqual(chips, KINDS.map(([k, w]) => [k, w.chip]));
  const slugs = KINDS.map(([, w]) => w.slug);
  assert.equal(new Set(slugs).size, slugs.length, "slugs are unique");
  for (const [k, w] of KINDS) {
    assert.match(w.slug, /^[a-z][a-z0-9-]*$/, `${k}: slug`);
    assert.ok(w.skills.trim() && w.chip.trim(), `${k}: words`);
    assert.ok(Object.hasOwn(ISSUE.worlds, w.world) && w.world !== "all", `${k}: world`);
    assert.equal(w.guards.length, 3, `${k}: three guardrails`);
    assert.equal(new Set(w.guards).size, 3, `${k}: no guardrail twice`);
    for (const g of w.guards) assert.ok(Object.hasOwn(GUARD, g) && g !== "start", `${k}: guardrail ${g}`);
    assert.ok(w.watch.title.trim() && w.watch.text.trim(), `${k}: its own guardrail`);
  }
});

test("each kind of work's page has its stub on the main site and in every edition", () => {
  /** No stub, no page at that address: the chip's quick start would link to a 404. */
  for (const [, w] of KINDS) {
    assert.ok(fs.existsSync(new URL(`../for/${w.slug}/index.html`, import.meta.url)), `for/${w.slug}/index.html`);
    for (const ek of Object.keys(EDITIONS.editions)) {
      assert.ok(fs.existsSync(new URL(`../${ek}/for/${w.slug}/index.html`, import.meta.url)), `${ek}/for/${w.slug}/index.html`);
    }
  }
});

test("a kind of work's page: its heading, its sections, the prompts and its title, and no switcher", () => {
  /** Says "your skills" in the heading, has every section the landing links to, and its Copy buttons copy a prompt
      that's there. The owner took the switcher to the other kinds of work off the landing ("remove this from the
      landing of the individual sector pages"). */
  for (const [k, w] of KINDS) {
    const h = workFrom(src, k);
    assert.ok(h.includes(`<h1 id="pageH">Your ${w.skills} skills, <mark>supported by AI.</mark></h1>`), `${k}: heading`);
    assert.match(h, new RegExp(`<html lang="en"[^>]* data-page="for/${w.slug}" data-kind="${k}">`), `${k}: data-page`);
    assert.ok(h.includes(`<title>${w.chip}, supported by AI | HI AI</title>`), `${k}: title`);
    for (const [id] of WORK_SECTIONS) assert.ok(h.includes(`<section class="wsec" id="${id}">`), `${k}: #${id}`);
    const land = h.match(/<section class="land wland"[\s\S]*?<\/section>/)[0];
    assert.ok(!land.includes("/for/") && !land.includes("Not your work"), `${k}: no switcher on the landing`);
    for (const [, id] of h.matchAll(/data-src="([\w-]+)"/g)) assert.ok(h.includes(` id="${id}"`), `${k}: copies #${id}`);
    assert.ok(h.includes(w.watch.title), `${k}: its own guardrail`);
    assert.ok(h.includes(`href="/for/${w.slug}/"`), `${k}: footer editions point here`);
  }
});

test("the tools on a kind of work's page come from its tasks, alphabetically, with real reviews", () => {
  /** No brand is favoured, and an "Our review" link must land on a review that exists. */
  for (const [k] of KINDS) {
    const tools = workTools(k);
    const named = new Set(ROLES[k].tasks.flatMap(t => Object.keys(t.tools)).filter(x => x !== "assistant"));
    assert.deepEqual(new Set(tools.map(t => t.key)), named, `${k}: every tool its tasks name`);
    assert.deepEqual(tools.map(t => t.name), [...tools.map(t => t.name)].sort((a, b) => a.localeCompare(b, "en")), `${k}: alphabetical`);
    for (const t of tools) if (t.review) assert.ok(TOOLS.tools.some(x => `review-${x.slug}` === t.review), `${k}: ${t.review}`);
  }
});

test("on an edition, a kind of work's page links within the edition, and privacy links the regulator there", () => {
  /** Someone on the Mallorca edition stays on it, and the privacy guardrail points at the Spanish regulator. */
  for (const [ek, ed] of Object.entries(EDITIONS.editions)) {
    const h = workFrom(applyEdition(src, ek, ed), "finance", { key: ek, name: ed.name, place: ed.place });
    assert.ok(h.includes(`href="/${ek}/for/finance/"`), "the footer's edition link stays on this page");
    assert.ok(h.includes(`<a href="/${ek}/this-week/">All this week’s stories</a>`) || h.includes(`href="/${ek}/this-week/"`), "This week in the edition");
    assert.match(h, /aepd\.es/, "the regulator there");
  }
});

test("the quick start under the headline: the first task, what stays yours, the watch-out and the page", () => {
  /** The owner: "something that quickly adds value". Four things, all from checked data, and the way to the page. */
  for (const [k, w] of KINDS) {
    const t = ROLES[k].tasks[0], h = kitHtml(k, workHref(k));
    for (const part of [t.title, w.watch.title, `href="${workHref(k)}"`]) assert.ok(h.includes(part.replace(/&/g, "&amp;")), `${k}: ${part}`);
    // Your skills first, as everywhere on the site (the owner, 8 Dec 2026: "you skills should be first").
    assert.ok(h.indexOf("<b>Your skills</b>") >= 0 && h.indexOf("<b>Your skills</b>") < h.indexOf("<b>AI support</b>"), `${k}: your skills first`);
  }
  assert.match(src, /<div class="kit" id="kit" hidden><\/div>/, "an empty, hidden quick start under the chips");
});

test("the quick start opens on a pick, never on arrival", () => {
  /** A choice kept from earlier in the visit tailors the page quietly. Opening the quick start then would push the
      dashboard down while the page loads. */
  const main = read("src/main.js");
  assert.match(main, /const role = b\.dataset\.work === work \? "" : b\.dataset\.work;\s*keepWork\(role\);\s*pickWork\(role, true\);/, "a click opens it");
  assert.match(main, /if \(saved\) pickWork\(saved\);/, "a kept choice doesn't");
  assert.ok(main.includes("if (kit && work && open)"), "only open shows it");
});

test("a kind of work's page names its work on <html> as data-kind, never data-work", () => {
  /** The chips are found by [data-work]; an <html data-work> caught every click on the page and un-picked the work. */
  for (const [k] of KINDS) assert.doesNotMatch(workFrom(src, k).match(/<html[^>]*>/)[0], /data-work/, k);
  assert.ok(read("src/main.js").includes("document.documentElement.dataset.kind"));
});

test("Creative's page spells out the crafts inside it, first; other pages have none", () => {
  /** The owner, 8 Dec 2026: "add creative and then specify more on the page, so design, art direction, copy writing
      etc". Each craft is split into your skills and AI support like a task, and the landing links to them. */
  const crafts = WORK.designer.disciplines;
  assert.deepEqual(crafts.slice(0, 3).map(d => d.name), ["Design", "Art direction", "Copywriting"]);
  const h = workFrom(src, "designer");
  const sec = h.match(/<section class="wsec" id="w-crafts">[\s\S]*?<\/section>/)?.[0];
  assert.ok(sec, "Creative has its crafts");
  assert.ok(h.indexOf('id="w-crafts"') < h.indexOf('id="w-tasks"'), "crafts come first");
  assert.ok(h.includes('<a href="#w-crafts" data-go="w-crafts">Every craft</a>'), "the landing links to them");
  for (const d of crafts) {
    for (const t of [d.name, d.skills, d.ai]) assert.ok(t.trim() && sec.includes(t.replaceAll("&", "&amp;")), `${d.name}: ${t}`);
  }
  assert.equal((sec.match(/<b>Your skills<\/b>/g) ?? []).length, crafts.length);
  assert.equal((sec.match(/<b>AI support<\/b>/g) ?? []).length, crafts.length);
  for (const [k, w] of KINDS) if (!w.disciplines) assert.ok(!workFrom(src, k).includes('id="w-crafts"'), `${k}: no crafts`);
});

test("the words for each kind of work follow the tone rules", () => {
  /** Warm and plain, never hype, the site is multilingual, so never "plain English", and "your skills" rather than
      "human intelligence". */
  assert.doesNotMatch(JSON.stringify(WORK) + read("src/work.js"), /plain English|human intelligence|game.?chang|supercharg|unlock|revolutionar|best.in.class/i);
});

test("the headline turns through every kind of work, in the chips' order and with their words", () => {
  /** "Your skills," first, which is all it reads without JavaScript, then each kind of work, so the headline and the
      chips under it never disagree. They're marked data-turn, never data-work, which would make each one a chip. The
      longest has to fit "Your … skills," on one line of a 360px phone (src/styles.css, .kinds): "hospitality" does. */
  const box = src.match(/<span class="kinds" id="kinds">(.*?)<\/span> <mark>supported by AI\.<\/mark>/);
  assert.ok(box, "the turning words sit just before supported by AI.");
  const items = [...box[1].matchAll(/<span(?: class="on"| data-turn="([\w-]+)")>(.*?)<\/span>/g)].map(m => [m[1] ?? "", m[2]]);
  assert.deepEqual(items, [["", "skills,"], ...KINDS.map(([k, w]) => [k, `<i>${w.word ?? w.skills}</i> skills,`])]);
  assert.equal((box[1].match(/class="on"/g) ?? []).length, 1, "one shows at a time");
  assert.doesNotMatch(box[1], /data-work/);
  for (const [k, w] of KINDS) assert.ok((w.word ?? w.skills).length <= "hospitality".length, `${k}: short enough to turn`);
});

test("the header's wordmark unfolds into human intelligence, with ai support, and nothing sits above the headline", () => {
  /** The owner, 8 Dec 2026: "the animated logo should be in the nav, lighter font colour and simpler font", then
      "remove above the headline". Folded, the line reads hiai, the same as the plain wordmark under it that holds
      the space. The link's label is what screen readers get, and the headline's hidden text is the headline. */
  const mark = src.match(/<a class="mark" href="\/" aria-label="HI AI home"><span class="wm" aria-hidden="true"><span class="hiai unfold">(.*?)<\/a>/)[1];
  const line = mark.match(/<span class="line">(.*)<\/span><\/span><\/span>$/)[1];
  assert.equal(mark.slice(0, mark.indexOf('<span class="line">')).replace(/<[^>]+>/g, ""), "hiai");
  assert.equal(line.replace(/<span class="x">.*?<\/span>/g, "").replace(/<[^>]+>/g, ""), "hiai");
  assert.equal(line.replace(/<[^>]+>/g, ""), "human intelligence, with ai support");
  assert.match(src, /<h1><span class="vh">Your skills, supported by AI\.<\/span><span class="big" aria-hidden="true">Your <span class="kinds"/);
  assert.doesNotMatch(src.slice(src.indexOf('<section class="hero">')), /class="unfold"/);
});

// 9 Dec 2026, the owner: "the tailoring and plans should be much more relatable, much more refined to the roles".
const BANNED = /plain English|human intelligence|game.?chang|supercharg|unlock|revolutionar|best.in.class|power.?up/i;
const unesc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

test("every kind of work has six jobs in its own words, each with a ready prompt", () => {
  /** The plan picks four of the six by time sink, the page shows all six, and each prompt has [brackets] to fill. */
  for (const [k] of KINDS) {
    const tasks = ROLES[k].tasks;
    assert.equal(tasks.length, 6, `${k}: six jobs`);
    assert.equal(new Set(tasks.map(t => t.title)).size, 6, `${k}: no job twice`);
    for (const t of tasks) {
      assert.match(t.example ?? "", /\[[^\]]+\]/, `${k}: "${t.title}" has a prompt with [brackets]`);
      assert.ok(t.example.length <= 420, `${k}: "${t.title}" prompt fits a card (${t.example.length})`);
    }
  }
  assert.doesNotMatch(JSON.stringify(ROLES), BANNED);
});

test("what your skills bring reads as what people are good at, in the site's voice", () => {
  /** The owner, 12 Dec 2026: the "Your skills" lines read "really mundane", a list of duties. They now say what someone
      is good at in that job and what clients, guests or the team value them for. Every one (each job's craft, each
      kind of work's craft under its heading and Creative's crafts) is one short line that fits the card, ends in a
      full stop with curly apostrophes, keeps people as the subject, and never makes AI a tool, a partner or a coach
      or promises with "will". */
  const lines = [
    ...Object.entries(ROLES).flatMap(([k, r]) => [[k, r.craft], ...r.tasks.map(t => [`${k}: ${t.title}`, t.craft])]),
    ...WORK.designer.disciplines.map(d => [`Creative craft: ${d.name}`, d.skills]),
  ];
  for (const [where, line] of lines) {
    assert.ok(line.length <= 90, `${where}: short enough for the card (${line.length})`);
    assert.match(line, /\.$/, `${where}: ends in a full stop`);
    assert.doesNotMatch(line, /'/, `${where}: curly apostrophes`);
    assert.doesNotMatch(line, /^AI\b/, `${where}: the line is about the person, not AI`);
    assert.doesNotMatch(line, /\b(tools?|partner|coach\w*|teammate|sidekick|know-how|will)\b/i, `${where}: "${line}"`);
  }
});

test("no job makes AI a person: no partner, tutor or coach in a title, an AI line or a free way in", () => {
  /** AI isn't a person (CLAUDE.md, "Brand voice"). The owner, 12 Dec 2026, renamed "A practice partner for learners",
      "An honest editor for your drafts" and "A patient tutor for any new skill", and the free ways in that called a
      free assistant "a study partner" or "a patient tutor" went with them. A ready prompt may still ask an assistant
      to act a part ("Act as a patient tutor for…"): that's the reader's instruction, not how we describe AI. */
  for (const [k, r] of Object.entries(ROLES)) {
    for (const t of r.tasks) {
      for (const part of [t.title, t.ai, t.free]) {
        assert.doesNotMatch(part, /\b(partner|tutor|coach\w*|teammate|sidekick)\b/i, `${k}: "${part}"`);
      }
    }
  }
});

test("a kind of work's page: a week in it, every prompt, and how others do it", () => {
  /** Three moments from a real week sit above the jobs; the prompts section has one per job; the others section is
      there even before its stories are. */
  for (const [k, w] of KINDS) {
    const h = workFrom(src, k);
    assert.equal(w.week?.length, 3, `${k}: three moments`);
    for (const m of w.week) assert.ok(h.includes(unesc(m.text)), `${k}: "${m.text}" on the page`);
    assert.equal([...h.matchAll(/data-src="wp\d+"/g)].length, ROLES[k].tasks.length, `${k}: a prompt per job`);
    for (const o of w.others ?? []) {
      assert.match(o.url, /^https:\/\/[^\s]+$/, `${k}: ${o.who}`);
      assert.match(o.date, /^\d{4}-\d{2}-\d{2}$/, `${k}: ${o.who}`);
      assert.ok(o.who && o.what && o.stayedHuman && o.source, `${k}: ${o.who} is complete`);
      assert.ok(h.includes(unesc(o.who)), `${k}: ${o.who} on the page`);
    }
  }
});

test("the quick start carries the first job's prompt, with a Copy button that copies it", () => {
  /** The prompt is the thing someone can use in the next minute, so it's in the quick start, not only on the page. */
  for (const [k] of KINDS) {
    const h = kitHtml(k, workHref(k));
    assert.ok(h.includes(unesc(ROLES[k].tasks[0].example)), `${k}: the prompt`);
    assert.match(h, /data-src="kitPr"/);
    assert.match(h, /id="kitPr"/);
  }
});

test("each kind of work has news of its own and real examples of others doing it", () => {
  /** The owner: "genuine content". At least three dated stories tagged with each kind of work, and at least one
      published example of people in it using AI. The weekly refresh keeps the stories coming (docs/refresh.md). */
  for (const [k, w] of KINDS) {
    const own = ISSUE.stories.filter(s => s.roles?.includes(k));
    assert.ok(own.length >= 3, `${k}: ${own.length} stories of its own`);
    assert.ok(own.filter(s => s.date).length >= 3, `${k}: three of them dated`);
    assert.ok((w.others ?? []).length >= 1, `${k}: an example of others doing it`);
  }
});

test("each kind of work has two or three tools of its own and a photo of the work", () => {
  /** The owner chose two or three tools per kind of work, so its page and kit lead with tools made for it; and every
      kind of work has a real photo (CC0 or public domain, credited in src/images/README.md). */
  for (const [k] of KINDS) {
    const own = roleTools(k);
    assert.ok(own.length >= 2 && own.length <= 3, `${k}: ${own.length} tools of its own`);
    const img = ROLES[k].images?.[0];
    assert.ok(img?.src?.startsWith("roles/") && img.alt && img.credit, `${k}: a credited photo`);
  }
});

test("a kind of work's page keeps its ads on the right, never across the page", () => {
  /** The owner, 11 Dec 2026: "keep the ads to the right". No strip at the top of the column: the ads sit in the column
      on the right on wide screens, and once at the end of the page where there's no room for that column. */
  for (const [k] of KINDS) {
    const h = workFrom(src, k);
    assert.ok(!h.includes('data-slot="leaderboard"'), `${k}: no strip across the page`);
    const rail = h.match(/<aside class="rail" aria-label="Advertisements">[\s\S]*?<\/aside>/)?.[0] ?? "";
    assert.ok(rail.includes('data-slot="box"'), `${k}: ads in the column on the right`);
    assert.ok(h.indexOf('class="ad box inline"') > h.indexOf('id="w-prompts"'), `${k}: the narrow-screen ad comes after the page`);
  }
});

test("Where AI can help is one table of the jobs, and loses none of their detail", () => {
  /** The owner, 11 Dec 2026: "simplify the where ai can help section without losing the detail". One row a job: its
      title, what your skills bring, where AI supports it and the free way in, every word from roles.json. The column
      labels are said once at the top, and each row keeps its own for screen readers and narrow screens. */
  for (const [k] of KINDS) {
    const h = workFrom(src, k);
    const sec = h.match(/<section class="wsec" id="w-tasks">[\s\S]*?<\/section>/)[0];
    const rows = [...sec.matchAll(/<article class="wjob">[\s\S]*?<\/article>/g)].map(m => m[0]);
    assert.equal(rows.length, ROLES[k].tasks.length, `${k}: a row a job`);
    ROLES[k].tasks.forEach((t, i) => {
      for (const part of [t.title, t.craft, t.ai, t.free]) assert.ok(rows[i].includes(unesc(part)), `${k} job ${i + 1}: "${part}"`);
      assert.match(rows[i], /<b class="wjl wjm">Your skills<\/b>[\s\S]*<b class="wjl wja">AI support<\/b>[\s\S]*<b>Free way in:<\/b>/, `${k} job ${i + 1}: labelled`);
    });
    assert.match(sec, /<div class="wjh" aria-hidden="true">/, `${k}: the column labels, once`);
    assert.ok(!sec.includes('class="task"'), `${k}: no card per job`);
  }
});
