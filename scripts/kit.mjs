// The supporter kit's files (public/kit/, offered on /join/): the hi/ai mark, the "Human made, AI supported." badges,
// the HI AI seal and the stickers, each as SVG and PNG for light and dark backgrounds; three LinkedIn post pictures;
// profile banners; and one zip of everything. Run it by hand after changing src/data/pledge.json or a drawing here:
//
//   node scripts/kit.mjs
//
// Every picture is drawn here as SVG in the site's own fonts (from node_modules), with the lettering turned into
// shapes, so a file looks the same in any app whether or not it has the fonts. sharp then saves the PNGs. The files
// are committed, so the site's build never needs this script. public/kit/manifest.json records which version of
// pledge.json the pictures were drawn from; tests/kit.test.mjs fails when they're out of date.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, utimesSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import * as fontkit from "fontkit";
import { decompress } from "wawoff2";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "..");
const OUT = resolve(root, "public/kit");
const PLEDGE_FILE = resolve(root, "src/data/pledge.json");
const PLEDGE = JSON.parse(readFileSync(PLEDGE_FILE, "utf8"));
const V = PLEDGE.versions;

/* The brand's colours (src/styles.css :root). Human = lime, AI = violet, never swapped. */
const C = { hi: "#C6FF3D", ai: "#7C5CFF", aiInk: "#5B3DF0", pop: "#FF5FA2", ink: "#121218", paper: "#F6F6F3", white: "#FFFFFF", muted: "#585866", secAi: "#E9E3FF", secHi: "#EBF8C9" };

/* Fonts: the site's variable WOFF2 files, unpacked to TrueType so fontkit can set their weight. */
const FONT_FILES = {
  unbounded: "@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2",
  figtree: "@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2",
  caveat: "@fontsource-variable/caveat/files/caveat-latin-wght-normal.woff2",
};
const BASE = {};
for (const [k, f] of Object.entries(FONT_FILES)) {
  BASE[k] = fontkit.create(Buffer.from(await decompress(readFileSync(resolve(root, "node_modules", f)))));
}
const FONTS = new Map();
const font = (name, wght) => {
  const key = `${name}${wght}`;
  if (!FONTS.has(key)) FONTS.set(key, BASE[name].getVariation({ wght }));
  return FONTS.get(key);
};
const UNB = w => font("unbounded", w), FIG = w => font("figtree", w), CAV = w => font("caveat", w);

const n = v => Math.round(v * 100) / 100;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* A glyph's outline as path data, each point mapped by fn (font units, y up, in; picture units out). */
function outline(glyph, fn) {
  let d = "";
  for (const { command, args } of glyph.path.commands) {
    const pts = [];
    for (let i = 0; i < args.length; i += 2) pts.push(fn(args[i], args[i + 1]).map(n).join(" "));
    d += { moveTo: "M", lineTo: "L", quadraticCurveTo: "Q", bezierCurveTo: "C", closePath: "Z" }[command] + pts.join(" ");
  }
  return d;
}

/* Lay out one line: each glyph and where it starts, and the line's width. track: extra space per letter, in em. */
function layout(str, f, size, track = 0) {
  const r = f.layout(str);
  const s = size / f.unitsPerEm;
  let x = 0;
  const glyphs = r.glyphs.map((g, i) => {
    const p = r.positions[i];
    const at = { g, x: x + p.xOffset * s, y: p.yOffset * s, adv: p.xAdvance * s };
    x += p.xAdvance * s + track * size;
    return at;
  });
  return { glyphs, width: glyphs.length ? x - track * size : 0, s };
}
const width = (str, f, size, track = 0) => layout(str, f, size, track).width;

/* One line of text as a filled path. y is the baseline unless baseline is "central" (the middle of the font's ascent and
   descent, as SVG's dominant-baseline: central). anchor: start, middle or end. */
function text(str, { f, size, x = 0, y = 0, anchor = "start", track = 0, fill = C.ink, baseline = "alphabetic" }) {
  const { glyphs, width: w, s } = layout(str, f, size, track);
  const x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
  const by = baseline === "central" ? y + ((f.ascent + f.descent) / 2) * s : y;
  const d = glyphs.map(({ g, x: gx, y: gy }) => outline(g, (px, py) => [x0 + gx + px * s, by - gy - py * s])).join("");
  return `<path fill="${fill}" d="${d}"/>`;
}

/* Text around a circle (the seal): on the top, reading clockwise, or the bottom, reading left to right, upright.
   r is the baseline's radius; the letters stand outward on the top and inward on the bottom. */
function arcText(str, { f, size, cx, cy, r, side = "top", track = 0, fill = C.ink }) {
  const { glyphs, width: w, s } = layout(str, f, size, track);
  return `<path fill="${fill}" d="${glyphs.map(({ g, x: gx, adv }) => {
    const mid = gx + adv / 2 - w / 2; // the glyph's middle, along the arc from its centre
    const a = mid / r;
    const sin = Math.sin(a), cos = Math.cos(a);
    if (side === "top") {
      const [qx, qy, tx, ty, ux, uy] = [cx + r * sin, cy - r * cos, cos, sin, sin, -cos];
      return outline(g, (px, py) => { const u = px * s - adv / 2, v = py * s; return [qx + u * tx + v * ux, qy + u * ty + v * uy]; });
    }
    const [qx, qy, tx, ty, ux, uy] = [cx + r * sin, cy + r * cos, cos, -sin, -sin, -cos];
    return outline(g, (px, py) => { const u = px * s - adv / 2, v = py * s; return [qx + u * tx + v * ux, qy + u * ty + v * uy]; });
  }).join("")}"/>`;
}

/* Split text into lines no wider than max, breaking between sentences first (unless sentences is false), with the
   lines of each sentence balanced so the last isn't left short. */
function wrap(str, f, size, max, track = 0, sentences = true) {
  const parts = sentences ? str.split(/(?<=[.:]) /) : [str];
  return parts.flatMap(t => balance(t, f, size, max, track));
}
function balance(str, f, size, max, track) {
  const lines = wrap1(str, f, size, max, track);
  if (lines.length < 2) return lines;
  let lo = max / lines.length, hi = max;
  for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (wrap1(str, f, size, mid, track).length > lines.length) lo = mid; else hi = mid; }
  return wrap1(str, f, size, hi, track);
}
function wrap1(str, f, size, max, track) {
  const lines = [];
  let line = "";
  for (const word of str.split(" ")) {
    const t = line ? `${line} ${word}` : word;
    if (line && width(t, f, size, track) > max) { lines.push(line); line = word; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

const rr = (x, y, w, h, r, attrs) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" ${attrs}/>`;
/* A rounded rectangle with only some corners rounded: [top-left, top-right, bottom-right, bottom-left]. */
function rrPath(x, y, w, h, [a, b, c, d]) {
  return `M${n(x + a)} ${n(y)}H${n(x + w - b)}${b ? `A${b} ${b} 0 0 1 ${n(x + w)} ${n(y + b)}` : ""}V${n(y + h - c)}${c ? `A${c} ${c} 0 0 1 ${n(x + w - c)} ${n(y + h)}` : ""}`
    + `H${n(x + d)}${d ? `A${d} ${d} 0 0 1 ${n(x)} ${n(y + h - d)}` : ""}V${n(y + a)}${a ? `A${a} ${a} 0 0 1 ${n(x + a)} ${n(y)}` : ""}Z`;
}

/* A drawing: its body in its own units (0,0 to w,h), and an SVG file of it. */
const art = (w, h, body) => ({ w, h, body });
const svgFile = ({ w, h, body }, title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(w)} ${n(h)}" width="${n(w)}" height="${n(h)}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${body}</svg>\n`;
/* Place a drawing inside another: at (x, y), scaled to width wide, turned deg degrees about its middle. */
const place = (a, x, y, wide = a.w, deg = 0) => {
  const k = wide / a.w;
  const turn = deg ? ` rotate(${deg} ${n(a.w / 2)} ${n(a.h / 2)})` : "";
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(k * 1000) / 1000})${turn}">${a.body}</g>`;
};
/* Turn a drawing in its own file, growing the box to fit. */
function tilted(a, deg, pad = 6) {
  const r = (Math.abs(deg) * Math.PI) / 180;
  const w = a.w * Math.cos(r) + a.h * Math.sin(r) + pad * 2, h = a.w * Math.sin(r) + a.h * Math.cos(r) + pad * 2;
  return art(w, h, `<g transform="translate(${n((w - a.w) / 2)} ${n((h - a.h) / 2)}) rotate(${deg} ${n(a.w / 2)} ${n(a.h / 2)})">${a.body}</g>`);
}

/* ---- The drawings ---- */

/* The split circle, as in the site's footer: "hi" in ink on lime over "ai" in white on violet (no "x" between for now:
   the owner, 10 Dec 2026, "remove the x on the logo for now"), and a rim (ink on light backgrounds, white on
   dark). 220 units across. */
function mark(dark = false) {
  return art(220, 220,
    `<circle cx="110" cy="110" r="109" fill="${dark ? C.white : C.ink}"/>`
    + `<path d="M10 110a100 100 0 0 1 200 0z" fill="${C.hi}"/><path d="M10 110a100 100 0 0 0 200 0z" fill="${C.ai}"/>`
    + text("hi", { f: UNB(900), size: 62, x: 110, y: 70, anchor: "middle", track: -0.045, baseline: "central", fill: C.ink })
    + text("ai", { f: UNB(900), size: 62, x: 110, y: 150, anchor: "middle", track: -0.045, baseline: "central", fill: C.white }));
}

/* "Human made, AI supported." with the mark: a pill on two lines, or one line for signatures and footers. */
function badge(dark = false, oneLine = false) {
  const f = FIG(800), fill = dark ? C.white : C.ink, bg = dark ? C.ink : C.white, edge = dark ? C.white : C.ink;
  if (oneLine) {
    const size = 28, words = "Human made, AI supported.", tw = width(words, f, size), h = 72, m = 56;
    const w = 8 + m + 16 + tw + 28;
    return art(w, h, rr(1.5, 1.5, w - 3, h - 3, (h - 3) / 2, `fill="${bg}" stroke="${edge}" stroke-width="3"`)
      + place(mark(dark), 8, 8, m) + text(words, { f, size, x: 8 + m + 16, y: h / 2, baseline: "central", fill }));
  }
  const size = 40, lh = 46, lines = ["Human made,", "AI supported."], tw = Math.max(...lines.map(l => width(l, f, size))), h = 128, m = 100;
  const w = 14 + m + 22 + tw + 40, cap = f.capHeight * (size / f.unitsPerEm), top = (h - (cap + lh)) / 2 + cap;
  return art(w, h, rr(1.5, 1.5, w - 3, h - 3, (h - 3) / 2, `fill="${bg}" stroke="${edge}" stroke-width="3"`)
    + place(mark(dark), 14, 14, m) + lines.map((l, i) => text(l, { f, size, x: 14 + m + 22, y: top + i * lh, fill })).join(""));
}

/* The HI AI seal: the mark in a ring that reads WE SAY HI AI over PROGRESSIVE · RESPONSIBLE · INFORMED, the way we
   build our skills. A way of working, not a certificate: the fair-use rules on /join/ say so. The bottom words are
   longer, so they're set smaller, to fit between the two dots. */
const SEAL_TOP = "WE SAY HI AI", SEAL_BOTTOM = "PROGRESSIVE · RESPONSIBLE · INFORMED";
function seal(dark = false) {
  const R = 200, ring = dark ? C.ink : C.white, edge = dark ? C.white : C.ink, words = dark ? C.hi : C.ink, f = UNB(800), size = 27;
  const cap = f.capHeight * (size / f.unitsPerEm), mid = 166;
  let small = 21;
  while (small > 12 && width(SEAL_BOTTOM, f, small, 0.03) > 400) small -= 0.5;
  return art(400, 400,
    `<circle cx="${R}" cy="${R}" r="196" fill="${ring}" stroke="${edge}" stroke-width="6"/>`
    + `<circle cx="${R}" cy="${R}" r="137" fill="none" stroke="${edge}" stroke-width="3"/>`
    + arcText(SEAL_TOP, { f, size, cx: R, cy: R, r: mid - cap / 2, side: "top", track: 0.08, fill: words })
    + arcText(SEAL_BOTTOM, { f, size: small, cx: R, cy: R, r: mid + (f.capHeight * (small / f.unitsPerEm)) / 2, side: "bottom", track: 0.03, fill: words })
    + `<circle cx="${R - 158}" cy="${R}" r="6" fill="${dark ? C.hi : C.ai}"/><circle cx="${R + 158}" cy="${R}" r="6" fill="${dark ? C.hi : C.ai}"/>`
    + place(mark(dark), R - 125, R - 125, 250));
}

/* Stickers: flat die-cut shapes as on the site, with a white edge, a hard offset shadow and a slight tilt. On dark
   backgrounds the colours of the slogan swap and the white edge does the work the shadow does on light ones. */
const shadow = (dark, pathOrRect) => (dark ? "" : pathOrRect.replace("/>", ` fill="${C.ink}" fill-opacity=".3"/>`));

function slogan(dark = false) {
  const f = UNB(900), size = 52, lh = 58, lines = ["No slop.", "Just skills."], pad = 38;
  const tw = Math.max(...lines.map(l => width(l, f, size, -0.02))), cap = f.capHeight * (size / f.unitsPerEm);
  const w = tw + pad * 2, h = cap + lh + pad * 2 + 10, e = 11, o = 16;
  const body = shadow(dark, `<rect x="0" y="${o}" width="${n(w + e * 2)}" height="${n(h + e * 2)}" rx="${26 + e}"/>`)
    + rr(0, 0, w + e * 2, h + e * 2, 26 + e, `fill="${C.white}"`)
    + rr(e, e, w, h, 26, `fill="${dark ? C.hi : C.ink}"`)
    + lines.map((l, i) => text(l, { f, size, x: e + pad, y: e + pad + cap + i * lh, track: -0.02, fill: dark ? C.ink : C.hi })).join("");
  return tilted(art(w + e * 2, h + e * 2 + o, body), -6);
}

function nametag(dark = false) {
  const w = 330, head = 132, h = 276, r = 26, b = 4, e = dark ? 10 : 0, o = 14;
  const body = shadow(dark, `<rect x="${e}" y="${e + o}" width="${w}" height="${h}" rx="${r}"/>`)
    + (dark ? rr(0, 0, w + e * 2, h + e * 2, r + e, `fill="${C.white}"`) : "")
    + rr(e, e, w, h, r, `fill="${C.white}"`)
    + `<path d="${rrPath(e, e, w, head, [r, r, 0, 0])}" fill="${C.ai}"/>`
    + text("HELLO", { f: UNB(900), size: 54, x: e + w / 2, y: e + 72, anchor: "middle", track: -0.01, fill: C.white })
    + text("my name is", { f: FIG(700), size: 25, x: e + w / 2, y: e + 112, anchor: "middle", track: 0.02, fill: C.white })
    + text("human", { f: CAV(700), size: 104, x: e + w / 2, y: e + head + 100, anchor: "middle", fill: C.ink })
    + rr(e + b / 2, e + b / 2, w - b, h - b, r - b / 2, `fill="none" stroke="${C.ink}" stroke-width="${b}"`);
  return tilted(art(w + e * 2, h + e * 2 + (dark ? 0 : o), body), 7);
}

function keys(dark = false) {
  const k = 150, edge = dark ? C.white : C.ink;
  const key = (x, y, deg, fill, word, ink) => {
    const c = `${n(x + k / 2)} ${n(y + k / 2)}`;
    return `<g transform="rotate(${deg} ${c})">`
      + (dark ? rr(x - 7, y - 7, k + 14, k + 29, 26, `fill="${C.white}"`) : "")
      + rr(x, y + 15, k, k, 20, `fill="${C.ink}"`)
      + rr(x, y, k, k, 20, `fill="${fill}" stroke="${edge}" stroke-width="3"`)
      + text(word, { f: UNB(900), size: 54, x: x + k / 2, y: y + k / 2 - 2, anchor: "middle", track: -0.045, baseline: "central", fill: ink }) + `</g>`;
  };
  const cursor = `<g transform="translate(286 170) rotate(-8 38 38) scale(2.4)"><path d="M7 4.5 25 17l-8.2 1.4 4.6 8.6-3.6 1.9-4.6-8.6L7 25.5z" fill="${C.pop}" stroke="${C.white}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/></g>`;
  return art(380, 290, key(14, 18, -8, C.hi, "hi", C.ink) + key(148, 74, 8, C.ai, "ai", C.white) + cursor);
}

/* "AI helped. I checked.": a split pill, violet for the AI's part and lime for yours. who: "I" or "We". */
function helped(dark = false, who = "I") {
  const f = FIG(800), size = 40, h = 104, pad = 34, a = "AI helped.", b = `${who} checked.`;
  const wa = width(a, f, size) + pad * 2, wb = width(b, f, size) + pad * 2, w = wa + wb, r = h / 2, e = 10, o = 14;
  const body = shadow(dark, `<rect x="0" y="${o}" width="${n(w + e * 2)}" height="${n(h + e * 2)}" rx="${r + e}"/>`)
    + rr(0, 0, w + e * 2, h + e * 2, r + e, `fill="${C.white}"`)
    + `<path d="${rrPath(e, e, wa, h, [r, 0, 0, r])}" fill="${C.ai}"/><path d="${rrPath(e + wa, e, wb, h, [0, r, r, 0])}" fill="${C.hi}"/>`
    + rr(e + 1.5, e + 1.5, w - 3, h - 3, r - 1.5, `fill="none" stroke="${C.ink}" stroke-width="3"`)
    + text(a, { f, size, x: e + wa / 2, y: e + h / 2, anchor: "middle", baseline: "central", fill: C.white })
    + text(b, { f, size, x: e + wa + wb / 2, y: e + h / 2, anchor: "middle", baseline: "central", fill: C.ink });
  return tilted(art(w + e * 2, h + e * 2 + o, body), -4);
}

/* The wordmark: "we say" over "hiai", "hi" in ink and "ai" in violet. size is the hiai's. */
function wordmark(size, onDark = false) {
  const f = UNB(900), track = -0.045, hw = width("hi", f, size, track) + track * size, small = size * 0.42;
  const ink = onDark ? C.white : C.ink;
  return art(width("hiai", f, size, track), size * 1.32,
    text("we say", { f: FIG(700), size: small, x: 0, y: small * 0.95, fill: onDark ? C.white : C.muted })
    + text("hi", { f, size, x: 0, y: size * 1.26, track, fill: ink }) + text("ai", { f, size, x: hw, y: size * 1.26, track, fill: onDark ? C.hi : C.ai }));
}

/* ---- Pictures for LinkedIn ---- */

const DOMAIN = "wesayhi.ai/join";

/* A square post picture, 1200 × 1200: the wordmark and a sticker along the top, then a pill, the headline line from
   the version's Now lines and three more of them in the middle, and who says HI AI along the bottom. */
function post({ bg, pill, head, lines, sign, sticker, stickerAt }) {
  const S = 1200, x = 96, maxW = S - x * 2, f = FIG(850), foot = 132, top = 250, bottom = S - foot - 70;
  // The type shrinks a step at a time until the block fits between the top row and the footer.
  let size, lh, ls, ll, heads, list, capH, blockH;
  for (let k = 1; k > 0.7; k -= 0.03) {
    size = 112 * k; lh = size * 1.04; ls = 44 * Math.max(k, 0.86); ll = ls * 1.27;
    heads = wrap(head, f, size, maxW, -0.03);
    list = lines.map(l => wrap(l, FIG(600), ls, maxW - 80, 0, false));
    capH = f.capHeight * (size / f.unitsPerEm);
    blockH = 48 + 74 + capH + (heads.length - 1) * lh + 92 + list.reduce((t, l) => t + l.length * ll + 22, -22);
    if (blockH <= bottom - top) break;
  }
  let y = top + Math.max(0, (bottom - top - blockH) / 2);
  let body = place(wordmark(84), x, 80, width("hiai", UNB(900), 84, -0.045));
  const pw = width(pill, FIG(700), 25, 0.06) + 38;
  body += rr(x, y, pw, 48, 8, `fill="${C.ink}"`) + text(pill, { f: FIG(700), size: 25, x: x + 19, y: y + 24, track: 0.06, baseline: "central", fill: C.hi });
  y += 48 + 74 + capH;
  heads.forEach((l, i) => { body += text(l, { f, size, x, y: y + i * lh, track: -0.03, fill: C.ink }); });
  y += (heads.length - 1) * lh + 92;
  list.forEach((lsx, i) => {
    body += `<circle cx="${x + 26}" cy="${n(y - ls * 0.34)}" r="26" fill="${C.ink}"/>` + text(String(i + 1), { f: FIG(800), size: 27, x: x + 26, y: y - ls * 0.34, anchor: "middle", baseline: "central", fill: C.hi });
    lsx.forEach((t, j) => { body += text(t, { f: FIG(600), size: ls, x: x + 80, y: y + j * ll, fill: C.ink }); });
    y += lsx.length * ll + 22;
  });
  body += `<rect x="0" y="${S - foot}" width="${S}" height="${foot}" fill="${C.ink}"/>`
    + text(sign, { f: FIG(800), size: 40, x, y: S - foot / 2, baseline: "central", fill: C.white })
    + text(DOMAIN, { f: FIG(700), size: 34, x: S - x, y: S - foot / 2, anchor: "end", baseline: "central", fill: C.hi });
  body += place(sticker, stickerAt[0], stickerAt[1], stickerAt[2]);
  return art(S, S, `<rect width="${S}" height="${S}" fill="${bg}"/>` + body);
}

/* Profile banners. LinkedIn puts your photo or logo over the lower left, so the words sit on the right. Person:
   1584 × 396; company: 1512 × 256 (LinkedIn's current size for a Page cover; the older 1128 × 191 is the same shape). */
function banner({ w, h, bg, ink, accent, head, sign, size, onDark }) {
  const f = FIG(850), m = h * 0.72, right = w - h * 0.16, gap = h * 0.1;
  const textRight = right - m - gap;
  const lines = wrap(head, f, size, w * 0.5, -0.025);
  const lh = size * 1.04, small = size * 0.42, block = (lines.length - 1) * lh + f.capHeight * (size / f.unitsPerEm) + small * 1.9;
  let y = (h - block) / 2 + f.capHeight * (size / f.unitsPerEm);
  let body = `<rect width="${w}" height="${h}" fill="${bg}"/>`;
  // A dot grid down the left, like the site's picture slots, so the space behind the photo isn't blank. It stops
  // short of the words.
  const wordsLeft = textRight - Math.max(...lines.map(l => width(l, f, size, -0.025)));
  for (let gx = 22; gx < Math.min(w * 0.36, wordsLeft - 60); gx += 26) for (let gy = 22; gy < h; gy += 26) body += `<circle cx="${gx}" cy="${gy}" r="2.4" fill="${ink}" fill-opacity=".14"/>`;
  lines.forEach((l, i) => { body += text(l, { f, size, x: textRight, y: y + i * lh, anchor: "end", track: -0.025, fill: ink }); });
  y += (lines.length - 1) * lh + small * 1.9;
  body += text(sign, { f: FIG(700), size: small, x: textRight, y, anchor: "end", fill: accent });
  body += place(mark(onDark), right - m, (h - m) / 2, m, -7);
  return art(w, h, body);
}

/* ---- Write it all ---- */

const files = [];
const save = (name, data) => { writeFileSync(resolve(OUT, name), data); files.push(name); };
async function png(name, svg, scale = 1, flatten = null) {
  let img = sharp(Buffer.from(svg), { density: 72 * scale });
  if (flatten) img = img.flatten({ background: flatten });
  save(name, await img.png({ compressionLevel: 9, adaptiveFiltering: true, palette: false }).toBuffer());
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

/* Marks, badges and stickers: SVG and PNG, light and dark. The PNGs are about 1,200 px across (the mark 1,024). */
const ITEMS = [
  { id: "hiai-mark", title: "HI AI mark: a circle split into hi and ai", draw: d => mark(d), px: 1024 },
  { id: "human-made-badge", title: "Human made, AI supported.", draw: d => badge(d), px: 1200 },
  { id: "human-made-line", title: "Human made, AI supported.", draw: d => badge(d, true), px: 880 },
  { id: "hi-ai-seal", title: "We say HI AI: progressive, responsible, informed", draw: d => seal(d), px: 1200 },
  { id: "sticker-no-slop", title: "No slop. Just skills.", draw: d => slogan(d), px: 1000 },
  { id: "sticker-name-tag", title: "Hello, my name is human", draw: d => nametag(d), px: 900 },
  { id: "sticker-hi-ai-keys", title: "hi and ai keys, with a cursor", draw: d => keys(d), px: 1000 },
  { id: "sticker-ai-helped-i", title: "AI helped. I checked.", draw: d => helped(d, "I"), px: 1200 },
  { id: "sticker-ai-helped-we", title: "AI helped. We checked.", draw: d => helped(d, "We"), px: 1200 },
];
for (const it of ITEMS) {
  for (const tone of ["light", "dark"]) {
    const a = it.draw(tone === "dark");
    const svg = svgFile(a, it.title);
    save(`${it.id}-${tone}.svg`, svg);
    await png(`${it.id}-${tone}.png`, svg, it.px / a.w);
  }
}

/* LinkedIn posts, one per version. */
const POSTS = {
  business: { bg: C.hi, pill: "WE SAY HI AI", head: V.business.now[0], lines: [V.business.now[1], V.business.now[2], V.business.now[4]], sign: "We say HI AI.", sticker: helped(false, "We"), stickerAt: [600, 52, 520] },
  work: { bg: C.secAi, pill: "WE SAY HI AI", head: V.work.now[0], lines: [V.work.now[1], V.work.now[2], V.work.now[3]], sign: "I say HI AI.", sticker: nametag(false), stickerAt: [810, 36, 310] },
  student: { bg: C.white, pill: "WE SAY HI AI", head: V.student.now[2], lines: [V.student.now[0], V.student.now[3], V.student.now[4]], sign: "I say HI AI.", sticker: keys(false), stickerAt: [790, 40, 330] },
};
for (const [k, p] of Object.entries(POSTS)) await png(`linkedin-post-${k}.png`, svgFile(post(p), `We say HI AI: ${V[k].title}`), 1, C.white);

/* Banners: a person's in two colours, a company's in two. The heading is the skills line (pledge.json know: the
   owner went back to it on 11 Dec 2026), shorter than a Now line, so it sits big beside the photo. */
const KNOW = PLEDGE.know;
const BANNERS = {
  "linkedin-banner-person-lime": { w: 1584, h: 396, bg: C.hi, ink: C.ink, accent: C.aiInk, head: KNOW.i, sign: `I say HI AI · ${DOMAIN}`, size: 70 },
  "linkedin-banner-person-violet": { w: 1584, h: 396, bg: C.ai, ink: C.white, accent: C.hi, head: KNOW.i, sign: `I say HI AI · ${DOMAIN}`, size: 70, onDark: true },
  "linkedin-banner-company-lime": { w: 1512, h: 256, bg: C.hi, ink: C.ink, accent: C.aiInk, head: KNOW.we, sign: `We say HI AI · ${DOMAIN}`, size: 46 },
  "linkedin-banner-company-violet": { w: 1512, h: 256, bg: C.ai, ink: C.white, accent: C.hi, head: KNOW.we, sign: `We say HI AI · ${DOMAIN}`, size: 46, onDark: true },
};
for (const [k, b] of Object.entries(BANNERS)) await png(`${k}.png`, svgFile(banner(b), "HI AI banner"), 1, b.bg);

/* The picture a link to /join/ shows when it's shared (og:image): 1200 × 627, the size LinkedIn asks for. Not in the
   zip: it's for the page, not for supporters. */
function shareCard() {
  const w = 1200, h = 627, f = FIG(850), size = 84;
  let body = `<rect width="${w}" height="${h}" fill="${C.hi}"/>`;
  for (let gx = 24; gx < w; gx += 28) for (let gy = 24; gy < h; gy += 28) body += `<circle cx="${gx}" cy="${gy}" r="2.4" fill="${C.ink}" fill-opacity=".1"/>`;
  body += place(wordmark(64), 80, 64, width("hiai", UNB(900), 64, -0.045));
  ["Say HI AI.", "Show how you work."].forEach((l, i) => { body += text(l, { f, size, x: 80, y: 392 + i * 90, track: -0.03, fill: C.ink }); });
  body += text("Your skills, supported by AI. Badges, posts and banners, free.", { f: FIG(600), size: 32, x: 80, y: 560, fill: C.ink });
  body += place(seal(false), 876, 40, 262, 8);
  return art(w, h, body);
}
await png("join-share.png", svgFile(shareCard(), "HI AI: say it with us"), 1, C.hi);
const zipped = files.filter(f => f !== "join-share.png");

/* The zip: every file above, with fixed dates so the zip only changes when a picture does. */
const fixed = new Date("2026-12-10T12:00:00Z");
for (const f of zipped) utimesSync(resolve(OUT, f), fixed, fixed);
execFileSync("zip", ["-X", "-q", "-9", "hi-ai-kit.zip", ...zipped.slice().sort()], { cwd: OUT });

const pledgeHash = createHash("sha256").update(readFileSync(PLEDGE_FILE)).digest("hex").slice(0, 16);
const manifest = {
  _about: "Made by scripts/kit.mjs. pledge is a hash of src/data/pledge.json when the pictures were drawn; tests/kit.test.mjs checks it.",
  pledge: pledgeHash,
  files: {},
};
for (const f of [...files, "hi-ai-kit.zip"].sort()) {
  const bytes = statSync(resolve(OUT, f)).size;
  if (f.endsWith(".zip")) { manifest.files[f] = { bytes }; continue; }
  const m = await sharp(resolve(OUT, f)).metadata();
  manifest.files[f] = { bytes, width: Math.round(m.width), height: Math.round(m.height) };
}
writeFileSync(resolve(OUT, "manifest.json"), `${JSON.stringify(manifest, null, 1)}\n`);
console.log(`kit: ${files.length} files and the zip (${Math.round(statSync(resolve(OUT, "hi-ai-kit.zip")).size / 1024)} KB) in public/kit/`);
for (const f of readdirSync(OUT).sort()) if (statSync(resolve(OUT, f)).size > 3e6) console.warn(`kit: ${f} is over 3 MB, LinkedIn's limit for Page images`);
