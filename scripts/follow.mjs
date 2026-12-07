// The footer's "Follow" line, made at build time from site.config.json "social" (pure, so the tests can run it).
// Each page's footer has a <!--follow--> marker. A network shows only once its link is filled in; plain links only,
// never a like button, embed or SDK (they would track visitors and break the CSP). Until a link is set, previews show
// where it will go ("to be added"), as the site values do, and a production build shows nothing.

export const NETWORKS = Object.freeze({ facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn" });
const HOSTS = { facebook: /^https:\/\/(www\.)?facebook\.com\/[^\s"<>]+$/, instagram: /^https:\/\/(www\.)?instagram\.com\/[^\s"<>]+$/, linkedin: /^https:\/\/(www\.)?linkedin\.com\/[^\s"<>]+$/ };

/* Problems with the links in social, as sentences; [] when they're fine. Unknown networks and links to the wrong site
   are problems, so a typo can't put a stray link in the footer. */
export function followProblems(social = {}) {
  const out = [];
  for (const [k, url] of Object.entries(social)) {
    if (!Object.hasOwn(NETWORKS, k)) { out.push(`"${k}" isn't a network the footer knows`); continue; }
    if (url && !HOSTS[k].test(url)) out.push(`${NETWORKS[k]}: "${url}" should be an https link to ${NETWORKS[k]}`);
  }
  return out;
}

/* The footer line's HTML. preview: show networks without a link yet as "to be added". */
export function followHtml(social = {}, { preview = false } = {}) {
  const bad = followProblems(social);
  if (bad.length) throw new Error(`site.config.json social: ${bad.join("; ")}`);
  const parts = Object.entries(social).map(([k, url]) => {
    if (url) return `<a href="${url}" target="_blank" rel="noopener">${NETWORKS[k]}</a>`;
    return preview ? `<span class="soon">${NETWORKS[k]} [page to be added]</span>` : "";
  }).filter(Boolean);
  return parts.length ? `<p class="follow"><span>Follow HI AI</span>${parts.join("")}</p>` : "";
}
