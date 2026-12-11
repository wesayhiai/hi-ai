// Video thumbnails (docs/refresh.md, step 6): each course in src/data/videos.json shows its playlist's own YouTube
// thumbnail, saved in src/images/videos/ so the page never loads anything from YouTube (the CSP's img-src 'self'
// holds and no visitor's address reaches Google). The build turns each into small WebP files (src/images.js).
//
// For each course it asks YouTube's public oEmbed endpoint which video the playlist opens with, then downloads that
// video's 1280x720 thumbnail (maxresdefault, else hq720). Both are 16:9 with no black bars, so nothing gets cropped.
// It never uses a key and never touches the page's visitors: it runs on the Mac during the weekly refresh.
//
// YouTube's developer policies ask that stored data is refreshed or deleted within 30 days, so the weekly refresh
// runs this every Sunday, and a thumbnail that can't be refreshed for 30 days is deleted (the card then shows its
// fallback photo). A file for a course that's gone from videos.json is deleted too.
//
//   node scripts/video-thumbs.mjs            download every thumbnail, update videos.json, print what changed
//   node scripts/video-thumbs.mjs --check    only say what's missing or due; change nothing, fetch nothing
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const DATA = path.join(root, "src/data/videos.json");
const DIR = path.join(root, "src/images/videos");
const DAY = 86400000;
/* Thumbnails are refreshed weekly; one that couldn't be refreshed for this long is deleted (YouTube's 30-day rule). */
export const MAX_AGE_DAYS = 30;
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15 HI-AI-refresh";

/* Every course in videos.json, the basics first, as they appear in the file. */
export const allCourses = v => [v.basics, ...v.courses];

/* A short file name for a course, from its title: "Google AI Essentials" to "google-ai-essentials". */
export function slugFor(title) {
  return String(title).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}

/* The YouTube video id in a thumbnail address (https://i.ytimg.com/vi/<id>/hqdefault.jpg), or null. */
export function videoIdFrom(thumbUrl) {
  const m = /^https:\/\/i\d?\.ytimg\.com\/vi(?:_webp)?\/([\w-]{11})\//.exec(String(thumbUrl ?? ""));
  return m ? m[1] : null;
}

/* Width and height of a JPEG from its frame header, or null if the bytes aren't a JPEG we can read. */
export function jpegSize(buf) {
  if (!buf || buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
    const len = buf.readUInt16BE(i + 2);
    // SOF0 to SOF15, leaving out DHT (C4), JPG (C8) and DAC (CC), carry the frame's size.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}

/* Is this picture good enough for a card: at least 640px wide and 16:9 (so it fills the slot with no crop)? */
export function usable(size) {
  return !!size && size.width >= 640 && Math.abs(size.width * 9 - size.height * 16) <= size.width * 0.02;
}

/* Days between two ISO dates (YYYY-MM-DD); Infinity when there's no date. */
export const daysBetween = (from, to) => (from ? Math.round((Date.parse(to) - Date.parse(from)) / DAY) : Infinity);

/* What needs doing, without fetching anything: courses with no thumbnail, thumbnails older than a week (due), ones
   past the 30-day limit, and files no course uses. files: the names in src/images/videos/. today: YYYY-MM-DD. */
export function thumbReport(v, files, today) {
  const courses = allCourses(v);
  const used = new Set(courses.map(c => c.images?.[0]?.src).filter(Boolean).map(s => s.replace(/^videos\//, "")));
  return {
    missing: courses.filter(c => !c.images?.length).map(c => c.title),
    due: courses.filter(c => c.images?.length && daysBetween(c.thumb?.fetched, today) > 7).map(c => c.title),
    expired: courses.filter(c => c.images?.length && daysBetween(c.thumb?.fetched, today) > MAX_AGE_DAYS).map(c => c.title),
    unused: files.filter(f => !used.has(f)),
  };
}

/* One request with a timeout and one retry on a busy server: the response, or throws with the reason. */
async function get(url, tries = 2) {
  for (let i = 1; ; i++) {
    const res = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow", signal: AbortSignal.timeout(20000) });
    if (res.ok) return res;
    if (i >= tries || !(res.status === 429 || res.status >= 500)) throw new Error(`HTTP ${res.status} from ${new URL(url).host}`);
    await new Promise(r => setTimeout(r, 3000));
  }
}

/* The playlist's first video, its channel and the best 16:9 thumbnail as bytes. Throws with the reason if there's
   none. */
async function fetchThumb(playlistUrl) {
  const o = await (await get(`https://www.youtube.com/oembed?url=${encodeURIComponent(playlistUrl)}&format=json`)).json();
  const id = videoIdFrom(o.thumbnail_url);
  if (!id) throw new Error(`oEmbed gave no thumbnail (${o.thumbnail_url ?? "none"})`);
  for (const q of ["maxresdefault", "hq720"]) {
    let res;
    try { res = await get(`https://i.ytimg.com/vi/${id}/${q}.jpg`, 1); } catch { continue; }
    const buf = Buffer.from(await res.arrayBuffer());
    if (usable(jpegSize(buf))) return { id, channel: o.author_name ?? "", playlistTitle: o.title ?? "", buf };
  }
  throw new Error(`video ${id} has no 16:9 thumbnail of 640px or more`);
}

/* The alt text a new thumbnail gets until someone looks at it and writes a better one. */
export const defaultAlt = (c, channel) => `Opening frame of ${c.title}, a free course from ${channel || c.by} on YouTube`;

async function main(argv) {
  const check = argv.includes("--check");
  const today = new Date().toISOString().slice(0, 10);
  const v = JSON.parse(fs.readFileSync(DATA, "utf8"));
  fs.mkdirSync(DIR, { recursive: true });
  const files = () => fs.readdirSync(DIR).filter(f => /\.jpe?g$/.test(f));

  if (check) {
    const r = thumbReport(v, files(), today);
    console.log(`Video thumbnails, ${today}:`);
    console.log(`  missing: ${r.missing.join(", ") || "none"}`);
    console.log(`  due (over 7 days old): ${r.due.join(", ") || "none"}`);
    console.log(`  past ${MAX_AGE_DAYS} days, must go: ${r.expired.join(", ") || "none"}`);
    console.log(`  files no course uses: ${r.unused.join(", ") || "none"}`);
    process.exitCode = r.missing.length || r.expired.length || r.unused.length ? 1 : 0;
    return;
  }

  const lines = [], altToCheck = [];
  for (const c of allCourses(v)) {
    const file = c.images?.[0]?.src?.replace(/^videos\//, "") || `${slugFor(c.title)}.jpg`;
    try {
      const t = await fetchThumb(c.url);
      const before = fs.existsSync(path.join(DIR, file)) ? fs.readFileSync(path.join(DIR, file)) : null;
      fs.writeFileSync(path.join(DIR, file), t.buf);
      const sameVideo = c.thumb?.video === t.id && c.images?.[0]?.alt;
      if (!sameVideo) altToCheck.push(c.title);
      c.images = [{ src: `videos/${file}`, alt: sameVideo ? c.images[0].alt : defaultAlt(c, t.channel), credit: `Thumbnail: ${t.channel || c.by} on YouTube` }];
      c.thumb = { video: t.id, fetched: today };
      lines.push(`${c.title}: ${before && before.equals(t.buf) ? "unchanged" : before ? "new picture" : "added"} (video ${t.id}${t.playlistTitle && t.playlistTitle !== c.title ? `, playlist now called "${t.playlistTitle}"` : ""})`);
    } catch (e) {
      // Keep a thumbnail that's still inside the 30 days; past that, delete it and let the card show its fallback.
      const age = daysBetween(c.thumb?.fetched, today);
      if (c.images?.length && age <= MAX_AGE_DAYS) {
        lines.push(`${c.title}: FAILED (${e.message}); keeping the one from ${c.thumb.fetched}, ${MAX_AGE_DAYS - age} days left`);
      } else {
        if (fs.existsSync(path.join(DIR, file))) fs.rmSync(path.join(DIR, file));
        delete c.images;
        delete c.thumb;
        lines.push(`${c.title}: FAILED (${e.message}); no thumbnail, the card shows its fallback photo`);
      }
    }
  }
  const used = new Set(allCourses(v).map(c => c.images?.[0]?.src?.replace(/^videos\//, "")).filter(Boolean));
  for (const f of files()) if (!used.has(f)) { fs.rmSync(path.join(DIR, f)); lines.push(`Deleted ${f}: no course uses it`); }

  fs.writeFileSync(DATA, `${JSON.stringify(v, null, 2)}\n`);
  console.log(`Video thumbnails, ${today}:\n  ${lines.join("\n  ")}`);
  if (altToCheck.length) console.log(`\nNew pictures: look at each and write its alt text in videos.json by hand: ${altToCheck.join(", ")}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main(process.argv.slice(2));
