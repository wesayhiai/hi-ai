// Images on the site. Every one lives in src/images/ and the JSON data names it by its path there, with alt text:
//   "images": [{ "src": "stories/slop-word.jpg", "alt": "…", "credit": "Photo: …", "focus": "left" }]
// The first image in the list is the one shown; credit is optional. Slots crop photos to their shape from the middle;
// focus ("left", "right", "top" or "bottom") keeps that side in instead.
//
// At build time vite-imagetools turns each photo into WebP at three widths (EXIF and location data stripped), with
// hashed names for long caching, and the page gives the browser a srcset to pick from. Ads (src/images/ads/) are
// only converted to WebP, keeping their size: advertisers send them at twice the slot size for sharp screens.
// Nothing loads from another site, so the CSP's img-src 'self' still holds.
//
// Every slot has a fixed shape (aspect-ratio in CSS), so nothing moves when an image arrives. With no image, the slot
// shows a quiet placeholder in the site's colours, hidden from screen readers.

const PHOTOS = import.meta.glob(["./images/**/*.{jpg,jpeg,png,webp,avif}", "!./images/ads/**", "!./images/tools/**", "!./images/videos/**"], {
  eager: true,
  import: "default",
  query: { w: "400;800;1200", format: "webp", as: "picture" },
});
const AD_FILES = import.meta.glob("./images/ads/**/*.{jpg,jpeg,png,webp}", {
  eager: true,
  import: "default",
  query: { format: "webp", quality: "86" },
});

// Each course's YouTube thumbnail (src/images/videos/, saved on the site by scripts/video-thumbs.mjs, so nothing loads
// from YouTube). They show at most about 360px wide on a card and 64px in WATCH, so 160, 320 and 640px are enough.
const THUMBS = import.meta.glob("./images/videos/*.jpg", {
  eager: true,
  import: "default",
  query: { w: "160;320;640", format: "webp", as: "picture" },
});

// Each tool's own icon (src/images/tools/<slug>.png, from the maker's site), for "Latest AI tools, reviewed". They
// show at 32px at most, so one 64px WebP is enough for sharp screens.
const TOOL_ICONS = import.meta.glob("./images/tools/*.png", {
  eager: true,
  import: "default",
  query: { w: "64", format: "webp" },
});

// The sides a crop can favour. A class, not a style attribute, because the CSP allows no inline styles.
export const FOCUS = Object.freeze(["left", "right", "top", "bottom"]);

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* The <img> for a tool's icon, or "" if there's no file for that slug. The icon is decoration beside the tool's
   name, so its alt is empty. */
export function toolIconHtml(slug, size) {
  const url = TOOL_ICONS[`./images/tools/${slug}.png`];
  return url ? `<img class="ticon" src="${esc(url)}" width="${size}" height="${size}" alt="" loading="lazy" decoding="async">` : "";
}

/* The built address of an ad image named in ads.json ("ads/acme-300x250.png"), or null if the file isn't there. */
export const adUrl = path => AD_FILES[`./images/${path}`] ?? null;

/* The <img> for one image entry ({src, alt, credit, focus}), or "" if there's no entry or its file is missing. sizes
   says how wide the slot shows, so the browser fetches the right width. */
export function imgHtml(entry, sizes) {
  if (!entry || typeof entry.src !== "string") return "";
  const p = PHOTOS[`./images/${entry.src}`] ?? THUMBS[`./images/${entry.src}`];
  if (!p) {
    console.warn("Image not found in src/images:", entry.src);
    return "";
  }
  const srcset = Object.values(p.sources)[0];
  return `<img src="${esc(p.img.src)}" srcset="${esc(srcset)}" sizes="${esc(sizes)}" width="${p.img.w}" height="${p.img.h}"`
    + ` alt="${esc(entry.alt || "")}"${FOCUS.includes(entry.focus) ? ` class="focus-${entry.focus}"` : ""} loading="lazy" decoding="async">`
    + (entry.credit ? `<span class="credit">${esc(entry.credit)}</span>` : "");
}

/* An image slot for a list of images: ratio is "16x9", "4x3", "3x2" or "1x1"; tone tints the placeholder ("blue",
   "sun", "human", "ink"); cls adds classes. */
export function mediaHtml(images, { ratio = "16x9", tone = "blue", sizes = "100vw", cls = "" } = {}) {
  const img = imgHtml(Array.isArray(images) ? images[0] : null, sizes);
  const c = `media r${ratio}${cls ? ` ${cls}` : ""}`;
  return img ? `<div class="${c}">${img}</div>` : `<div class="${c} noimg tone-${tone}" aria-hidden="true"></div>`;
}

/* Fill the slots written into the HTML (data-img="key", with data-sizes) from src/data/section-images.json. A slot
   with no image keeps its placeholder. */
export function fillSlots(map, root = document) {
  for (const el of root.querySelectorAll("[data-img]")) {
    const img = imgHtml(map[el.dataset.img]?.images?.[0], el.dataset.sizes || "100vw");
    if (!img) continue;
    el.innerHTML = img;
    el.classList.remove("noimg");
    el.removeAttribute("aria-hidden");
  }
}
