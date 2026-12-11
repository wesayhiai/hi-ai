// The skills wording, in one place (the owner's pick, 11 Dec 2026: "Your know-how, taken further with AI.", "for
// now", so current, not final; see "Brand voice" in CLAUDE.md). The scripts that write plans and work pages take the
// words from here. index.html, join/ and how-it-works/ carry them in their markup, and tests/voice.test.mjs keeps
// those in step with this file, so a change of wording starts here and the test lists what else to change.
export const VOICE = {
  noun: "know-how", // the turning headline and the work pages: "Your hospitality know-how,"
  further: "taken further with AI.", // the headline's second line
  tagline: "Your know-how, taken further with AI.",
  own: "Your know-how", // the human half of a task card
  ai: "Taken further with AI", // the AI half of a task card
  unfold: "human intelligence, taken further with ai", // the header's wordmark, open
};
