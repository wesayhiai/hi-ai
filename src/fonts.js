// Self-hosted fonts (bundled by Vite), so pages make no requests to Google Fonts: visitors' addresses stay with us.
// The four families come from the design handover (7 Dec 2026): Unbounded for the wordmark, the hero and section
// heads; Space Grotesk for body copy, headlines in cards and labels; Space Mono for kickers and datelines; Caveat
// for the odd handwritten note. Each is a variable font except Space Mono, and the browser only downloads the
// subsets (Latin, Latin Extended…) a page actually uses.
import "@fontsource-variable/unbounded/wght.css";
import "@fontsource-variable/space-grotesk/wght.css";
import "@fontsource-variable/caveat/wght.css";
import "@fontsource/space-mono/400.css";
import "@fontsource/space-mono/700.css";
import "./styles.css";
