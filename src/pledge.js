// We say HI AI (what we believe and how we work) as HTML, from src/data/pledge.json, so every page says the same
// words. Pure (data in, text out): vite.config.js fills <!--pledge--> (the section on /our-promise/ and the
// editions) and <!--pledge-versions--> (the three versions on /join/) with these at build time, and the tests run
// them. Nothing here needs JavaScript in the browser: on /join/ the version picker is radio buttons, and CSS shows the
// one that's ticked.
import PLEDGE from "./data/pledge.json" with { type: "json" };

export { PLEDGE };
export const VERSION_KEYS = Object.freeze(Object.keys(PLEDGE.versions));
export const DEFAULT_VERSION = "work";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const items = lines => lines.map(l => `<li>${esc(l)}</li>`).join("");

/* The two levels, Now and Next, side by side when there's room. h: the heading level inside the section. */
function levels(now, next, h, nowTitle = PLEDGE.now.title) {
  return `<div class="plnn">`
    + `<div class="pln"><${h}><span class="plk">${esc(PLEDGE.now.label)}</span> ${esc(nowTitle)}</${h}><ol>${items(now)}</ol></div>`
    + `<div class="pln nx"><${h}><span class="plk">${esc(PLEDGE.next.label)}</span> ${esc(PLEDGE.next.title)}</${h}><ul>${items(next)}</ul></div>`
    + `</div>`;
}

/* One of pledge.json's lines (spine, why) as safe text, for the places that show it on its own: the /join/ dek. */
export function lineText(key) {
  if (typeof PLEDGE[key] !== "string") throw new Error(`pledge: no line "${key}"`);
  return esc(PLEDGE[key]);
}

/* The belief as the community says it: the heading, the spine, why, and the core lines. For index.html's #pledge
   (the id stays, so old links keep working). */
export function pledgeHtml() {
  return `<h2 id="pledgeH">${esc(PLEDGE.heading)}</h2>\n      <p class="plspine">${esc(PLEDGE.spine)}</p>\n      <p class="pldek">${esc(PLEDGE.why)}</p>\n      `
    + levels(PLEDGE.now.lines, PLEDGE.next.lines, "h3");
}

/* /join/: who's saying it (radio buttons) and the three versions. The ticked one shows; without :has() support all
   three show, each under its own heading. */
export function versionsHtml(checked = DEFAULT_VERSION) {
  if (!VERSION_KEYS.includes(checked)) throw new Error(`pledge: no version "${checked}"`);
  const picks = VERSION_KEYS.map(k => {
    const v = PLEDGE.versions[k];
    return `<label class="kpick"><input type="radio" name="pv" value="${k}" id="pv-${k}"${k === checked ? " checked" : ""}><span>${esc(v.tab)}</span></label>`;
  }).join("");
  const arts = VERSION_KEYS.map(k => {
    const v = PLEDGE.versions[k];
    return `<article class="kv" data-v="${k}" aria-labelledby="kv-${k}">`
      + `<h3 id="kv-${k}">${esc(v.title)} <small>${esc(v.who)}</small></h3>`
      + levels(v.now, v.next, "h4", v.nowTitle) + `</article>`;
  }).join("\n    ");
  return `<fieldset class="kwho"><legend>I’m saying it as</legend><div class="kpicks">${picks}</div></fieldset>\n    `
    + `<div class="kvs">\n    ${arts}\n    </div>`;
}
