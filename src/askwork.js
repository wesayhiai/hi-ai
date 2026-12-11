// "What's your work?": the home page asks once, in a pop-up, and the visitor's own device keeps the answer (the owner,
// 11 Dec 2026: "should be a pop up industry choice or remebered if logged in (in future) or remebered by google", then
// "then everything is relevant"). Buttons, not a dropdown (the owner finds dropdowns confusing), the same kinds of work
// as the pills under the headline (src/data/work.json), and Skip.
//
// What's kept, and where: one value in the browser's localStorage under KEEP_KEY, on this device only. Either a key of
// work.json ("hospitality") or SKIPPED, meaning they skipped the question or went back to every kind of work, so the
// pop-up doesn't ask again. Nothing else: no time, no count, no id. It's never sent anywhere, and no cookie is set.
// This file is the only one that touches localStorage (tests/askwork.test.mjs checks), so the promise on the privacy
// page has one place to hold.
//
// Signing in, later: there is no account yet. If one comes, keptWork() is the one place a choice is read from, so an
// account's choice becomes one more source here (the account's first, then the device's), and the value stays the same
// work key, so moving it is a copy. See CLAUDE.md, "Your work, asked once and kept on this device".
import { WORK } from "./work.js";

export const KEEP_KEY = "hiaiWork";
export const SKIPPED = "none";

/* The choice kept on this device: a key of work.json, SKIPPED, or null if they've never answered (or the browser keeps
   nothing: private mode, storage turned off). Anything else that's there (an old or edited value) counts as never. */
export function keptWork() {
  try {
    const v = localStorage.getItem(KEEP_KEY);
    return v === SKIPPED || (v && Object.hasOwn(WORK, v)) ? v : null;
  } catch {
    return null;
  }
}

/* Keep a choice on this device: a key of work.json, or anything else (""/"other"/SKIPPED) for "every kind of work".
   A browser that keeps nothing simply asks again next time. */
export function keepWork(role) {
  try {
    localStorage.setItem(KEEP_KEY, Object.hasOwn(WORK, role) ? role : SKIPPED);
  } catch { /* private mode or storage off: nothing kept, so the pop-up may ask again */ }
}

/**
 * Wire up the pop-up (#workAsk, in index.html's hero, so only the home page and each edition's have it).
 * @param {{onPick: (role: string) => void, onClose?: () => void}} hooks onPick gets a key of work.json, or "" for
 *   every kind of work; onClose runs after any close, picked or not, so the page can show what waited for it.
 * @returns {{open: (current?: string) => boolean, isOpen: () => boolean}} open() shows it, with the current choice
 *   pressed when they're changing it, and says whether it could (a browser without <dialog> just keeps the pills).
 */
export function mountWorkAsk({ onPick, onClose = () => {} }) {
  const dlg = document.getElementById("workAsk");
  if (!dlg) return { open: () => false, isOpen: () => false };
  const skip = document.getElementById("workSkip");
  let changing = false;

  /* Close it, then tell the page. role: what they chose ("" for every kind of work), or undefined if they only closed
     it while changing their choice, which keeps the one they had. */
  const done = role => {
    if (dlg.open) dlg.close();
    if (role !== undefined) onPick(role);
    onClose();
  };
  dlg.addEventListener("click", e => {
    const b = e.target.closest?.("[data-pick]");
    if (b) done(b.dataset.pick);
    // A click on the dimmed page around it: the same as Skip on first asking, nothing changed when changing.
    else if (e.target === dlg && outside(dlg, e)) done(changing ? undefined : "");
  });
  skip.addEventListener("click", () => done(""));
  // Escape: as a click outside.
  dlg.addEventListener("cancel", e => { e.preventDefault(); done(changing ? undefined : ""); });

  return {
    open(current = "") {
      if (typeof dlg.showModal !== "function" || dlg.open) return false;
      changing = !!current;
      dlg.classList.toggle("chg", changing);
      dlg.querySelectorAll("[data-pick]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.pick === current)));
      skip.textContent = changing ? "Every kind of work" : "Skip";
      dlg.showModal();
      // Focus the choice they have, if changing; else the dialog itself, so no button looks pre-picked.
      (dlg.querySelector('[aria-pressed="true"]') ?? dlg).focus();
      return true;
    },
    isOpen: () => dlg.open,
  };
}

/* Whether a click on the dialog element landed outside its card: the backdrop belongs to the dialog itself. */
function outside(dlg, e) {
  const r = dlg.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
}
