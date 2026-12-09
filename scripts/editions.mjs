// Local editions (src/data/editions.json). The build makes each edition's page from index.html with applyEdition,
// so an edition never drifts from the home page: change index.html and every edition follows. Pure (text in, text
// out), so the tests can run it. It throws when a part of index.html it changes isn't there exactly once, which
// stops the build rather than ship an edition that's quietly missing its changes.

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ID = /^[a-z][\w-]*$/;

/* Replace the one match of re in html with make(match, ...groups). A count other than one means index.html has
   changed shape, so stop and say which part. */
function once(html, re, make, what) {
  const n = [...html.matchAll(new RegExp(re.source, `${re.flags.replace("g", "")}g`))].length;
  if (n !== 1) throw new Error(`editions: expected one ${what} in index.html, found ${n}`);
  return html.replace(re, make);
}

/* One edition's page from index.html. key is its path ("mallorca"), ed its entry in editions.json. */
export function applyEdition(html, key, ed) {
  if (!ID.test(key)) throw new Error(`editions: "${key}" can't be a path`);
  let h = html;
  h = once(h, /<html lang="en">/, () => `<html lang="en" data-edition="${key}">`, "<html> tag");
  h = once(h, /<title>[^<]*<\/title>/, () => `<title>${esc(ed.title)}</title>`, "<title>");
  h = once(h, /<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${esc(ed.description)}">`, "description");
  h = once(h, /<meta property="og:title" content="[^"]*">/, () => `<meta property="og:title" content="HI AI ${esc(ed.name)}">`, "og:title");
  h = once(h, /<meta property="og:description" content="[^"]*">/, () => `<meta property="og:description" content="${esc(ed.description)}">`, "og:description");

  // The mark leads home to this edition, with its name beside it.
  h = once(h, /<a class="mark" href="\/" aria-label="HI AI home">([\s\S]*?)<\/a>/,
    (m, inner) => `<a class="mark" href="/${key}/" aria-label="HI AI ${esc(ed.name)}, home">${inner}<span class="edn" aria-hidden="true">${esc(ed.name)}</span></a>`,
    "mark");
  // The line under the headline, when the page has one (version D has the kinds of work there instead, 8 Dec 2026).
  if (h.includes('<p class="lede">')) h = once(h, /<p class="lede">[^<]*<\/p>/, () => `<p class="lede">${esc(ed.lede)}</p>`, "lede");
  // The example chips under the box, when the page has them (version D's dashboard has none, 8 Dec 2026).
  if (h.includes('<div class="eg" role="group" aria-label="Examples to try">')) {
    h = once(h, /(<div class="eg" role="group" aria-label="Examples to try">)[\s\S]*?(\n {2}<\/div>)/,
      (m, open, close) => open + ed.examples.map(x =>
        `\n    <button type="button" data-fill="${esc(x.text)}"${x.lang ? ` lang="${esc(x.lang)}"` : ""}>${esc(x.label)}</button>`).join("") + close,
      "examples group");
  }

  // The lead sections move up, in the order given, to just under the first ad.
  const blocks = ed.lead.map(id => {
    if (!ID.test(id)) throw new Error(`editions: "${id}" isn't a section id`);
    let block = "";
    h = once(h, new RegExp(`\\n<section [^>]*\\bid="${id}"[^>]*>[\\s\\S]*?\\n</section>\\n`), m => { block = m.trim(); return "\n"; }, `section #${id}`);
    return block;
  });
  h = once(h, /<div class="ad leaderboard"[^\n]*\n/, m => `${m}\n${blocks.join("\n\n")}\n`, "leaderboard ad");

  // The section bar follows the page: its links go in the order their parts now come, so moving a section up moves
  // its link up too.
  h = once(h, /(<nav class="cats" aria-label="Sections">\n<div class="wrap wide">\n {2})([^\n]*)/, (m, open, line) => {
    const links = [...line.matchAll(/<a href="#([\w-]+)" data-go="\1">[^<]*<\/a>/g)];
    if (links.map(l => l[0]).join("") !== line) throw new Error("editions: the section bar has something other than section links");
    const at = id => {
      const i = h.indexOf(` id="${id}"`);
      if (i < 0) throw new Error(`editions: the section bar links to #${id}, which isn't on the page`);
      return i;
    };
    return open + links.map(l => [at(l[1]), l[0]]).sort((x, y) => x[0] - y[0]).map(l => l[1]).join("");
  }, "section bar");

  // The footer's list of editions marks this one as the page you're on.
  h = once(h, /<p class="eds">[\s\S]*?<\/p>/, m => {
    if (!m.includes(`href="/${key}/"`)) throw new Error(`editions: the footer has no link to /${key}/`);
    return m.replace(' aria-current="page"', "").replace(`href="/${key}/"`, `href="/${key}/" aria-current="page"`);
  }, "footer editions list");
  return h;
}
