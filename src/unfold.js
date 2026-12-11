// The wordmark in the header: "hiai" unfolds into "human intelligence, taken further with ai" and folds back (the owner,
// 8 Dec 2026: "the animated logo should be in the nav, lighter font colour and simpler font"; before that it was the
// home page's top line, over the headline).
//
// The plain "hiai" stays in the page and holds the space; the unfolding line lies over it, so nothing in the header
// moves. The hidden letters are split into one span each and grown from font-size 0, so the words open up in place,
// in the wordmark's own face but light and grey (the owner: "actually use the same font just lighter weight and
// colour"). While it's open the header carries the class "open":
// an edition's name beside the mark steps aside, and on narrow phones so does "Human made, AI supported."
//
// The header stays on screen as you scroll, so it only plays while the page is near its top: it folds away once you
// scroll down and waits until you're back. It also waits while the tab is hidden or someone is typing in the box.
// Without JavaScript, and with reduced motion, it's the plain wordmark. Screen readers get the link's label.

const HOLD_SHUT = 4200; // ms the wordmark stays before unfolding
const HOLD_OPEN = 4200; // ms the full phrase stays before folding back
const STEP = 22; // ms between letters
const NEAR_TOP = 160; // px scrolled, beyond which it stays folded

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

/* Start the loop on the header's wordmark, if the page has the unfolding one. */
export function unfold() {
  const box = document.querySelector(".top .unfold");
  const line = box && box.querySelector(".line");
  const top = box && box.closest(".top");
  if (!line || !top || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  split(line);
  box.classList.add("ready");

  let typing = false, timer = 0;
  const near = () => scrollY < NEAR_TOP;
  const set = open => {
    stagger(line, open);
    line.classList.toggle("open", open);
    top.classList.toggle("open", open);
  };
  const toggle = () => {
    const opening = !line.classList.contains("open");
    if (opening && (!near() || typing || document.hidden)) { timer = setTimeout(toggle, 600); return; }
    set(opening);
    timer = setTimeout(toggle, opening ? HOLD_OPEN : HOLD_SHUT);
  };
  timer = setTimeout(toggle, 1100);

  addEventListener("scroll", () => {
    if (near() || !line.classList.contains("open")) return;
    clearTimeout(timer);
    set(false);
    timer = setTimeout(toggle, HOLD_SHUT);
  }, { passive: true });
  const sit = document.getElementById("sit");
  if (sit) {
    sit.addEventListener("focus", () => { typing = true; });
    sit.addEventListener("blur", () => { typing = false; });
  }
  addEventListener("pagehide", () => clearTimeout(timer));
}
