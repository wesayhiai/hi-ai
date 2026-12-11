// Matching content to a kind of work (src/match.js), and the tags it relies on: every `roles` tag in the content is a
// real kind of work, so a typo can't quietly drop an item from the page it was written for.
import { test } from "node:test";
import assert from "node:assert/strict";
import { closeness, forWork, taggedFor, newest } from "../src/match.js";
import WORK from "../src/data/work.json" with { type: "json" };
import ISSUE from "../src/data/stories.json" with { type: "json" };
import FEED from "../src/data/feed.json" with { type: "json" };
import PODS from "../src/data/podcasts.json" with { type: "json" };
import TOOLS from "../src/data/tools.json" with { type: "json" };

const KINDS = Object.keys(WORK.work);

test("what's tagged with the work comes first, then its world, newest first in each", () => {
  /** A finance story beats an office one, which beats a creative one; dates order each group; undated keep order. */
  const items = [
    { id: "creative", worlds: ["creative"], date: "2026-12-08" },
    { id: "office-old", worlds: ["office"], date: "2026-11-01" },
    { id: "finance", roles: ["finance"], worlds: ["creative"], date: "2026-10-01" },
    { id: "office-new", worlds: ["office"], date: "2026-12-01" },
    { id: "undated-a", worlds: ["trades"] },
    { id: "undated-b", worlds: ["trades"] },
  ];
  assert.deepEqual(forWork(items, "finance", "office").map(x => x.id),
    ["finance", "office-new", "office-old", "creative", "undated-a", "undated-b"]);
  assert.deepEqual(items.map(x => x.id)[0], "creative", "the original list is left as it was");
});

test("with no kind of work, everything ranks the same and the newest leads", () => {
  /** The home page before a pick: nothing is pushed down for a missing tag. */
  const items = [{ id: "a", date: "2026-11-01" }, { id: "b", date: "2026-12-01", roles: ["dev"] }];
  assert.deepEqual(forWork(items).map(x => x.id), ["b", "a"]);
  assert.equal(closeness({ roles: ["dev"] }, "", "all"), 1);
});

test("reading-list topics count as worlds", () => {
  /** feed.json's design/business/skills tags still match creative/business/office work before items carry roles. */
  assert.equal(closeness({ tags: ["design"] }, "designer", "creative"), 1);
  assert.equal(closeness({ tags: ["skills"] }, "finance", "office"), 1);
  assert.equal(closeness({ tags: ["business"] }, "finance", "office"), 2);
});

test("taggedFor and newest", () => {
  /** taggedFor keeps only the work's own items, newest first; newest gives the date for an "Updated" line. */
  const items = [{ roles: ["dev"], date: "2026-11-02" }, { roles: ["finance"], date: "2026-12-01" }, { roles: ["dev"], date: "2026-12-03" }];
  assert.deepEqual(taggedFor(items, "dev").map(x => x.date), ["2026-12-03", "2026-11-02"]);
  assert.equal(newest(items), "2026-12-03");
  assert.equal(newest([{}]), "");
});

test("every roles tag in the content is a real kind of work", () => {
  /** Stories, the reading list, podcasts and tools: a misspelt key would hide an item from its own page. */
  for (const [file, list] of [["stories", ISSUE.stories], ["feed", FEED.items], ["podcasts", PODS.items], ["tools", TOOLS.tools]]) {
    for (const x of list) {
      if (!x.roles) continue;
      assert.ok(Array.isArray(x.roles) && x.roles.length, `${file}: "${x.title ?? x.name}" has an empty roles list`);
      for (const r of x.roles) assert.ok(KINDS.includes(r), `${file}: "${x.title ?? x.name}" is tagged "${r}", which isn't a kind of work`);
    }
  }
});

test("dated stories have real dates, none in the future", () => {
  /** The cards show the date, so it must parse and can't be ahead of today. */
  const today = new Date().toISOString().slice(0, 10);
  for (const s of ISSUE.stories) {
    if (!s.date) continue;
    assert.match(s.date, /^\d{4}-\d{2}-\d{2}$/, s.title);
    assert.ok(!Number.isNaN(Date.parse(s.date)), s.title);
    assert.ok(s.date <= today, `${s.title} is dated ${s.date}, after today`);
  }
});
