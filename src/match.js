// Matching content to a kind of work (the owner, 9 Dec 2026: "news and tools should also be linked more smartly to
// the profession"). News, reading, podcasts and tools carry `roles`, keys of src/data/work.json. For a kind of work,
// what's tagged with it comes first, then what's tagged with its broader world (stories.json "worlds", feed.json
// "tags" through FEED_WORLDS), then the rest; newest first inside each group, and the file's own order where there's
// no date. Pure: shared by the page, the work pages' build and the tests.

/* The reading list's old topic tags, as the worlds they belong to, so untagged items still find their readers. */
const FEED_WORLDS = { design: "creative", business: "business", skills: "office" };

/* How close an item is to a kind of work: 0 tagged with it, 1 in its world, 2 anything else. role "" or unknown
   ranks everything by world alone; world "all" ranks everything the same. */
export function closeness(item, role = "", world = "all") {
  if (role && item.roles?.includes(role)) return 0;
  if (world === "all") return 1;
  const worlds = item.worlds ?? (item.tags ?? []).map(t => FEED_WORLDS[t]).filter(Boolean);
  return worlds.includes(world) ? 1 : 2;
}

/* The item's date as a number for sorting: its own `date`, else 0 (keeps its place among the undated). */
const when = item => (item.date ? Date.parse(item.date) || 0 : 0);

/* The list in order for this kind of work: closest first, newest first within, stable otherwise. Returns a copy. */
export function forWork(items, role = "", world = "all") {
  return items
    .map((x, i) => [closeness(x, role, world), when(x), i, x])
    .sort((a, b) => a[0] - b[0] || b[1] - a[1] || a[2] - b[2])
    .map(r => r[3]);
}

/* Only the items tagged with this kind of work, newest first. */
export const taggedFor = (items, role) => forWork(items.filter(x => x.roles?.includes(role)), role);

/* The photo a story or reading card shows: its own `images`, else the photo of the first of its kinds of work that has
   one (roles.json "images", the CC0 work photos), with that photo's alt text and credit, so a card never goes without
   one. The Sunday refresh still looks for a fitting CC0 photo first; this is the safety net (the owner, 11 Dec 2026).
   roles is roles.json. An empty list (no photo and no kind of work with one) leaves the tinted placeholder. */
export function cardImages(item, roles) {
  if (item.images?.length) return item.images;
  for (const r of item.roles ?? []) if (roles[r]?.images?.length) return roles[r].images;
  return [];
}

/* The picture on a video card (src/data/videos.json): the course's own YouTube thumbnail, saved on the site by
   scripts/video-thumbs.mjs, or, when it has none (YouTube gave none, or it couldn't be refreshed for 30 days), the
   photo of its fallback kind of work, so no video card goes without a picture. */
export function videoImages(course, roles) {
  return cardImages({ images: course.images, roles: course.fallback ? [course.fallback] : [] }, roles);
}

/* The newest date among some items, "" if none: for "Updated …" lines. */
export function newest(items) {
  const dates = items.map(x => x.date).filter(Boolean).sort();
  return dates.at(-1) ?? "";
}
