// The top line of the home page: the wordmark, "hiai", unfolds into "human intelligence, with ai support" and folds
// back, on a gentle loop (the owner, 8 Dec 2026: "try with the animated subhead being the logo, with AI support").
//
// The hidden letters are split into one span each and grown from font-size 0, so the words open up in place. The
// phrase is two halves that never break inside ("human intelligence," and "with ai support"), so it's one line from
// 680px and at most two on phones, and an invisible unfolded copy sits in the same grid cell, so the line always has
// room for the long version and nothing below it moves. Without JavaScript the line is just the wordmark; screen
// readers get the h1's hidden text instead of any of this.

const HOLD_SHUT = 3200; // ms the wordmark stays before unfolding
const HOLD_OPEN = 4200; // ms the full phrase stays before folding back
const STEP = 22; // ms between letters

/* Split each .x run into one span per letter, so each can grow on its own. */
function split(line) {
  for (const x of line.querySelectorAll(".x")) {
    const text = x.textContent;
    x.textContent = "";
    for (const ch of text) {
      const c = document.createElement("span");
      c.className = "c";
      c.textContent = ch;
      x.appendChild(c);
    }
  }
}

/* Stagger the letters: unfolding runs left to right inside each word, folding runs back the other way. */
function stagger(line, opening) {
  for (const x of line.querySelectorAll(".x")) {
    const cs = [...x.children];
    cs.forEach((c, i) => { c.style.transitionDelay = `${(opening ? i : cs.length - 1 - i) * STEP}ms`; });
  }
}

/* Start the loop on the home page's unfolding line, if there is one. Pauses while the visitor is typing in the box
   or the line is off screen; with reduced motion it just shows the full phrase. */
export function unfold() {
  const box = document.querySelector(".unfold");
  const line = box && box.querySelector(".line");
  if (!line) return;
  split(line);
  const ghost = line.cloneNode(true);
  ghost.classList.add("ghost", "open");
  box.insertBefore(ghost, line);
  box.classList.add("ready");

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    line.classList.add("open");
    return;
  }

  let onScreen = true, typing = false, timer = 0;
  const paused = () => !onScreen || typing || document.hidden;
  const toggle = () => {
    if (paused()) { timer = setTimeout(toggle, 600); return; }
    const opening = !line.classList.contains("open");
    stagger(line, opening);
    line.classList.toggle("open", opening);
    timer = setTimeout(toggle, opening ? HOLD_OPEN : HOLD_SHUT);
  };
  timer = setTimeout(toggle, 1100);

  new IntersectionObserver(es => { onScreen = es.some(e => e.isIntersecting); }).observe(box);
  const sit = document.getElementById("sit");
  if (sit) {
    sit.addEventListener("focus", () => { typing = true; });
    sit.addEventListener("blur", () => { typing = false; });
  }
  addEventListener("pagehide", () => clearTimeout(timer));
}
