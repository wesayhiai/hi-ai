// Local editions on the page (pure, so the tests can run it). The build makes each edition's page and marks it with
// data-edition on <html> (scripts/editions.mjs); src/main.js reads that and uses these to put local things first.
import EDITIONS from "./data/editions.json" with { type: "json" };

export const EDITION_LIST = EDITIONS.editions;

/* Short names for where a story is from, shown on its card. Only places a story can be tagged with. */
export const PLACE_LABELS = Object.freeze({ pm: "Balearics", es: "Spain", eu: "EU", fr: "France", uk: "UK", us: "US" });

/* The edition with this key, or null (the main site, or a key we don't have). */
export const editionFor = key => (key && Object.hasOwn(EDITIONS.editions, key) ? { key, ...EDITIONS.editions[key] } : null);

/* The edition for visitors in this place, or null, for the main site's "In Mallorca?" note. */
export function editionForPlace(place) {
  const key = Object.keys(EDITIONS.editions).find(k => EDITIONS.editions[k].place === place);
  return key ? editionFor(key) : null;
}

/* A copy of list with items from near places first, closest first (near is in order: the edition's own place, then
   its country, then the EU), and items from anywhere else in the world last; items with no "places" go between.
   Within each group the editor's order stands, and nothing is dropped. With no near places (the main site), the
   list comes back in its order. */
export function localFirst(list, near) {
  if (!near?.length) return [...list];
  const rank = x => {
    if (!x.places?.length) return near.length;
    const best = Math.min(...x.places.map(p => (near.includes(p) ? near.indexOf(p) : Infinity)));
    return best === Infinity ? near.length + 1 : best;
  };
  return list.map((x, i) => [rank(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(r => r[2]);
}

/* "UK · Spain" for a story's places, "" if it has none. */
export const placeLabel = places => (places || []).map(p => PLACE_LABELS[p]).filter(Boolean).join(" · ");
