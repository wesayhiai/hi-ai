// Ad slots on the home page, filled from src/data/ads.json. Two kinds of ad, both self-hosted:
//   - direct-sold: an image for each size, a link, alt text and the sponsor's name;
//   - house: our own words only (headline, text, button), pointing at the site's own sections.
// Either kind can be sold to (or meant for) one or more local editions ("editions": ["mallorca"]); without that list
// an ad runs everywhere.
// No ad network and no third-party script: every ad is a picture or some text plus a plain link, so ads set no
// cookies and track nobody. Adding a network (AdSense and the like) needs a consent banner, a looser CSP and a new
// privacy page, so it's the owner's call, not a code change.
//
// Pure functions (no DOM), so the tests can run them; src/main.js puts the HTML into the page.

/* The kinds of slot and the creative sizes each shows. A leaderboard is 728×90 on wider screens and 320×100 on
   phones, so a direct-sold leaderboard ad needs both images. */
export const SLOTS = Object.freeze({
  leaderboard: Object.freeze(["728x90", "320x100"]),
  box: Object.freeze(["300x250"]),
  tall: Object.freeze(["300x600"]),
});
export const SIZES = Object.freeze(["728x90", "320x100", "300x250", "300x600"]);
// House ads come in the site's colours.
export const TONES = Object.freeze(["blue", "sun", "ink", "human"]);
// From this width up, the leaderboard shows its 728×90 image (the same breakpoint as the CSS).
export const WIDE_FROM = 768;

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* Where an ad may send people: a section of this page ("#try"), another page of ours ("/how-it-works/"), or
   another site over https. Anything else (http, javascript:, mailto:, //host) is refused. */
export function linkKind(link) {
  if (typeof link !== "string" || !link) return null;
  if (/^#[A-Za-z][\w-]*$/.test(link)) return "section";
  if (/^\/(?![/\\])/.test(link)) return "page";
  try {
    const u = new URL(link);
    return u.protocol === "https:" && !u.username && !u.password ? "external" : null;
  } catch {
    return null;
  }
}

/* A house ad has words and no images; a direct-sold ad has images. */
export const isHouse = ad => !Object.keys(ad.images || {}).length;

/* What's wrong with one ad, or [] if nothing is. The tests run this on ads.json, and the page skips any ad with a
   problem rather than show it half made. */
export function problems(ad) {
  if (!ad || typeof ad !== "object" || Array.isArray(ad)) return ["not an object"];
  const p = [];
  if (typeof ad.id !== "string" || !/^[a-z0-9-]+$/.test(ad.id)) p.push("id");
  if (typeof ad.sponsor !== "string" || !ad.sponsor.trim()) p.push("sponsor");
  if (!linkKind(ad.link)) p.push("link");
  const imgs = ad.images ?? {};
  if (typeof imgs !== "object" || Array.isArray(imgs)) p.push("images");
  else for (const [k, v] of Object.entries(imgs)) if (!SIZES.includes(k) || typeof v !== "string" || !v) p.push(`images.${k}`);
  if (isHouse(ad)) {
    for (const k of ["headline", "text", "cta"]) if (typeof ad[k] !== "string" || !ad[k].trim()) p.push(k);
    if (ad.tone !== undefined && !TONES.includes(ad.tone)) p.push("tone");
  } else if (typeof ad.alt !== "string" || !ad.alt.trim()) {
    p.push("alt");
  }
  for (const k of ["from", "until"]) if (ad[k] != null && !/^\d{4}-\d{2}-\d{2}$/.test(ad[k])) p.push(k);
  if (ad.editions !== undefined && !(Array.isArray(ad.editions) && ad.editions.length
    && ad.editions.every(e => typeof e === "string" && /^[a-z][\w-]*$/.test(e)))) p.push("editions");
  return p;
}

/* Is the ad running on this day? from and until are ISO dates, and both days count. today is "YYYY-MM-DD". */
export const running = (ad, today) => (!ad.from || ad.from <= today) && (!ad.until || today <= ad.until);

/* Can this ad fill this kind of slot? House ads fit any; a direct-sold ad needs an image for every size it shows. */
export const fits = (ad, slot) => Object.hasOwn(SLOTS, slot) && (isHouse(ad) || SLOTS[slot].every(s => ad.images[s]));

/* A shuffled copy (Fisher–Yates). */
function shuffle(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* Is the ad for this page? edition is the page's edition key, "" on the main site. An ad with an editions list runs
   only on those editions; one without runs everywhere. */
export const forEdition = (ad, edition) => !ad.editions || ad.editions.includes(edition);

/* Choose an ad for each slot, in the order given. Paid ads go before house ads, and within each, ads meant for this
   edition go before ads that run everywhere. No ad shows twice on a page until there are more slots than ads, and
   two ads to the same place (both to #local, say) only when nothing else fits. Returns one ad (or null, if nothing
   fits) per slot. rand is Math.random on the page and a seeded one in the
   tests. */
export function deal(ads, slots, today, rand = Math.random, edition = "") {
  const ok = ads.filter(a => !problems(a).length && running(a, today) && forEdition(a, edition));
  const aimed = a => !!a.editions;
  const paid = ok.filter(a => !isHouse(a)), house = ok.filter(isHouse);
  const order = [paid.filter(aimed), paid.filter(a => !aimed(a)), house.filter(aimed), house.filter(a => !aimed(a))]
    .flatMap(group => shuffle(group, rand));
  const used = new Set(), links = new Set();
  return slots.map(slot => {
    const pick = order.find(a => !used.has(a) && !links.has(a.link) && fits(a, slot))
      || order.find(a => !used.has(a) && fits(a, slot)) || order.find(a => fits(a, slot)) || null;
    if (pick) { used.add(pick); links.add(pick.link); }
    return pick;
  });
}

/* The HTML for one ad in one kind of slot. url(path) turns an image path from ads.json into the built file's
   address. Every ad link carries rel="sponsored noopener"; other sites open in a new tab, and links to this page's
   sections scroll there (data-go). */
export function adHtml(ad, slot, url) {
  const kind = linkKind(ad.link);
  const attrs = `href="${esc(ad.link)}" rel="sponsored noopener"`
    + (kind === "external" ? ' target="_blank"' : "")
    + (kind === "section" ? ` data-go="${esc(ad.link.slice(1))}"` : "");
  if (isHouse(ad)) {
    const tone = TONES.includes(ad.tone) ? ad.tone : "blue";
    return `<a class="adlink house ad-${tone}" ${attrs}><i class="adbadge" aria-hidden="true">HI</i>`
      + `<span class="adcopy"><b>${esc(ad.headline)}</b><span>${esc(ad.text)}</span></span>`
      + `<span class="adcta">${esc(ad.cta)}</span></a>`;
  }
  const [main, phone] = SLOTS[slot];
  const [w, h] = (phone || main).split("x");
  const img = `<img src="${esc(url(ad.images[phone || main]))}" alt="${esc(ad.alt)}" width="${w}" height="${h}" loading="lazy" decoding="async">`;
  const pic = phone
    ? `<picture><source media="(min-width: ${WIDE_FROM}px)" srcset="${esc(url(ad.images[main]))}">${img}</picture>`
    : img;
  return `<a class="adlink" ${attrs}>${pic}</a>`;
}
