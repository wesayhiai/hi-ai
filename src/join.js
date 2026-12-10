// The supporter kit page (/join/): copy buttons, and the pledge card, drawn on a canvas on the visitor's own device
// from their name and the version they picked. Nothing they type leaves the page: no request, no storage. The
// version picker itself is radio buttons, and CSS shows the version that's ticked (src/join.css), so the pledge reads
// the same without this script.
import "./fonts.js";
import "./join.css";
import { PLEDGE, DEFAULT_VERSION } from "./pledge.js";

const $ = id => document.getElementById(id);
const chosen = () => document.querySelector('input[name="pv"]:checked')?.value || DEFAULT_VERSION;

/* ---- Copy buttons: data-copy names the element whose words to copy. Paragraphs become blank-line breaks and <br>
   a new line, so a post pastes into LinkedIn as it looks here. ---- */
function wordsOf(el) {
  const ps = el.querySelectorAll("p");
  if (!ps.length) return el.textContent.trim();
  return [...ps].map(p => {
    const c = p.cloneNode(true);
    c.querySelectorAll("br").forEach(br => br.replaceWith("\n"));
    return c.textContent.trim();
  }).join("\n\n");
}
function copy(text) {
  // The clipboard API first; the older way for browsers or frames that refuse it.
  const old = () => {
    const t = document.createElement("textarea");
    t.value = text;
    t.setAttribute("readonly", "");
    t.className = "kclip";
    document.body.append(t);
    t.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    t.remove();
    return ok;
  };
  try {
    return navigator.clipboard.writeText(text).then(() => true, () => old());
  } catch {
    return Promise.resolve(old());
  }
}
document.addEventListener("click", e => {
  const btn = e.target.closest("[data-copy]");
  if (!btn) return;
  const el = $(btn.dataset.copy);
  if (!el) return;
  const st = btn.closest(".body, .kbox")?.querySelector(".kst");
  copy(wordsOf(el)).then(ok => {
    if (st) st.textContent = ok ? "Copied." : "Couldn’t copy here. Select the words and copy them yourself.";
    if (!ok) getSelection()?.selectAllChildren(el);
  });
});

/* ---- The pledge card: 1080 × 1080, the version's colours as on the ready-made posts. ---- */
const canvas = $("cardCanvas");
if (canvas) card();

function card() {
  const ctx = canvas.getContext("2d");
  const S = 1080, X = 80;
  const C = { hi: "#C6FF3D", ai: "#7C5CFF", aiInk: "#5B3DF0", ink: "#121218", muted: "#585866", white: "#FFFFFF" };
  const BG = { business: C.hi, work: "#E9E3FF", student: C.white };
  const FIG = (w, px) => `${w} ${px}px "Figtree Variable", "Figtree", system-ui, sans-serif`;
  const UNB = (w, px) => `${w} ${px}px "Unbounded Variable", "Unbounded", "Arial Black", sans-serif`;
  const name = $("cardName"), where = $("cardWhere"), save = $("cardSave"), st = $("cardSt"), ver = $("cardVer");
  // The mark, from the badge on this page, so its address is right wherever the page is served.
  const markSrc = document.querySelector('.kprev img[src*="hiai-mark-light"]')?.src;
  const mark = new Image();
  let ready = false, queued = false;

  const spacing = px => { if ("letterSpacing" in ctx) ctx.letterSpacing = px; };
  function lines(text, font, max) {
    ctx.font = font;
    const out = [];
    let line = "";
    for (const w of text.split(" ")) {
      const t = line ? `${line} ${w}` : w;
      if (line && ctx.measureText(t).width > max) { out.push(line); line = w; } else line = t;
    }
    if (line) out.push(line);
    return out;
  }
  /* The same, with the lines evened out, so a heading doesn't leave one word on its own. */
  function even(text, font, max) {
    const n = lines(text, font, max).length;
    let lo = max / n, hi = max;
    for (let i = 0; i < 16 && n > 1; i++) { const mid = (lo + hi) / 2; if (lines(text, font, mid).length > n) lo = mid; else hi = mid; }
    return lines(text, font, hi);
  }

  function draw() {
    queued = false;
    const key = chosen(), v = PLEDGE.versions[key], we = key === "business";
    if (ver) ver.textContent = v.title;
    const who = name.value.trim(), place = where.value.trim();
    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = BG[key];
    ctx.fillRect(0, 0, S, S);
    ctx.textBaseline = "alphabetic";
    // The wordmark, top left, and the mark, top right.
    spacing("0px");
    ctx.fillStyle = C.muted; ctx.font = FIG(700, 30); ctx.fillText("we say", X, 104);
    spacing("-3.4px");
    ctx.font = UNB(900, 76); ctx.fillStyle = C.ink; ctx.fillText("hi", X, 178);
    const hw = ctx.measureText("hi").width - 3.4;
    ctx.fillStyle = C.ai; ctx.fillText("ai", X + hw, 178);
    spacing("0px");
    if (mark.complete && mark.naturalWidth) {
      ctx.save(); ctx.translate(S - X - 92, 140); ctx.rotate((-7 * Math.PI) / 180); ctx.drawImage(mark, -92, -92, 184, 184); ctx.restore();
    }
    // The middle: the pill, the big line, who and where, then the version's Now lines. Measured first, so the
    // block sits in the middle of the space between the top row and the footer, dropping Now lines that don't fit.
    const foot = S - 118, top = 250, bottom = foot - 44;
    const big = even(we ? "We’ve taken the HI AI pledge." : "I’ve taken the HI AI pledge.", FIG(850, 80), S - X * 2);
    const nl = who ? lines(who, FIG(800, 54), S - X * 2).slice(0, 2) : [];
    const pl = place ? [lines(place, FIG(600, 34), S - X * 2)[0]] : [];
    let now = v.now.map(l => lines(l, FIG(600, 32), S - X * 2 - 64));
    const height = list => 46 + 92 + (big.length - 1) * 84 + (nl.length ? 76 + (nl.length - 1) * 60 : 0)
      + (pl.length ? (nl.length ? 52 : 76) : 0) + (list.length ? 76 + list.reduce((t, ls) => t + ls.length * 40 + 14, -54) : 0) + 10;
    while (now.length > 3 && height(now) > bottom - top) now = now.slice(0, -1);
    let y = top + Math.max(0, (bottom - top - height(now)) / 2) + 34;
    ctx.font = FIG(700, 24); spacing("1.4px");
    const pill = "THE HI AI PLEDGE", pw = ctx.measureText(pill).width + 36;
    ctx.fillStyle = C.ink; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(X, y - 34, pw, 46, 8); else ctx.rect(X, y - 34, pw, 46); ctx.fill();
    ctx.fillStyle = C.hi; ctx.fillText(pill, X + 18, y - 3);
    y += 12 + 92 - 34 + 30;
    spacing("-2px");
    ctx.font = FIG(850, 80); ctx.fillStyle = C.ink;
    big.forEach((l, i) => ctx.fillText(l, X, y + i * 84));
    y += (big.length - 1) * 84;
    spacing("-1px");
    if (nl.length) {
      y += 76;
      ctx.font = FIG(800, 54); ctx.fillStyle = C.aiInk;
      nl.forEach((l, i) => ctx.fillText(l, X, y + i * 60));
      y += (nl.length - 1) * 60;
    }
    spacing("0px");
    if (pl.length) {
      y += nl.length ? 52 : 76;
      ctx.font = FIG(600, 34); ctx.fillStyle = C.ink; ctx.fillText(pl[0], X, y);
    }
    y += 76;
    now.forEach((ls, i) => {
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X + 20, y - 11, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.hi; ctx.font = FIG(800, 22); ctx.textAlign = "center"; ctx.fillText(String(i + 1), X + 20, y - 3); ctx.textAlign = "left";
      ctx.fillStyle = C.ink; ctx.font = FIG(600, 32);
      ls.forEach(l => { ctx.fillText(l, X + 60, y); y += 40; });
      y += 14;
    });
    // The footer.
    ctx.fillStyle = C.ink; ctx.fillRect(0, foot, S, S - foot);
    ctx.font = FIG(800, 36); ctx.fillStyle = C.white; ctx.fillText("Human made, AI supported.", X, foot + 70);
    ctx.font = FIG(700, 30); ctx.fillStyle = C.hi; ctx.textAlign = "right"; ctx.fillText("wesayhi.ai/join", S - X, foot + 70); ctx.textAlign = "left";
  }
  const later = () => { if (!queued && ready) { queued = true; requestAnimationFrame(draw); } };

  name.addEventListener("input", later);
  where.addEventListener("input", later);
  document.querySelectorAll('input[name="pv"]').forEach(r => r.addEventListener("change", later));
  mark.addEventListener("load", later);
  if (markSrc) mark.src = markSrc;

  save.addEventListener("click", () => {
    draw();
    try {
      canvas.toBlob(blob => {
        if (!blob) { st.textContent = "Couldn’t save the card here. Try another browser."; return; }
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "hi-ai-pledge-card.png";
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        st.textContent = "Saved as hi-ai-pledge-card.png. Thanks for taking the pledge.";
      }, "image/png");
    } catch {
      st.textContent = "Couldn’t save the card here. Try another browser.";
    }
  });

  // Draw once the brand fonts are in, so the first card isn't in a stand-in font.
  const fonts = document.fonts ? Promise.all([
    document.fonts.load(FIG(850, 80)), document.fonts.load(FIG(600, 32)), document.fonts.load(UNB(900, 76)),
  ]).catch(() => null) : Promise.resolve();
  fonts.then(() => { ready = true; save.disabled = false; draw(); });
}
