// The home page's headline turns through the kinds of work: "Your know-how,", then "Your creative know-how,", "Your
// media know-how,"… and round again, over "taken further with AI." (the owner, 8 Dec 2026: "have the sectors rotate between your
// skills"). Every version is in index.html, in one grid cell at the end of the first line, so the line is always as
// long as the longest and nothing moves when the words change: they only fade and slide.
//
// Picking a kind of work under the headline stops it on that work, and picking it again sets it turning from "Your
// skills," again. It waits while it's off screen, the tab is hidden or someone is typing in the box. With reduced
// motion it doesn't turn at all and only shows the picked work. Without JavaScript it reads "Your know-how,".

const EVERY = 2400; // ms each version stays

const box = document.getElementById("kinds");
const items = box ? [...box.children] : [];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let at = Math.max(0, items.findIndex(s => s.classList.contains("on")));
let held = false;

/* Show version i (0 is the plain "skills,"): the old one slides up and out, the new one up and in. */
function show(i) {
  if (i === at || !items[i]) return;
  items.forEach(s => s.classList.remove("out"));
  items[at].classList.replace("on", "out");
  items[i].classList.add("on");
  at = i;
}

/* Stop on a kind of work (a key of src/data/work.json), or, with "" or a key it doesn't have, go back to "Your
   skills," and carry on turning. Safe to call before turnKinds() starts and on pages without the headline. */
export function turnTo(role) {
  const i = role ? items.findIndex(s => s.dataset.turn === role) : -1;
  held = i > 0;
  show(held ? i : 0);
}

/* Start turning, if this page has the headline. */
export function turnKinds() {
  if (!box || still) return;
  let onScreen = true, typing = false, timer = 0;
  const tick = () => {
    if (!held && onScreen && !typing && !document.hidden) show((at + 1) % items.length);
    timer = setTimeout(tick, EVERY);
  };
  timer = setTimeout(tick, EVERY);
  new IntersectionObserver(es => { onScreen = es.some(e => e.isIntersecting); }).observe(box);
  const sit = document.getElementById("sit");
  if (sit) {
    sit.addEventListener("focus", () => { typing = true; });
    sit.addEventListener("blur", () => { typing = false; });
  }
  addEventListener("pagehide", () => clearTimeout(timer));
}
