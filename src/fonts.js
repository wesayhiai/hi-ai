// Self-hosted fonts (bundled by Vite), so pages make no requests to Google Fonts: visitors' addresses stay with us.
// Figtree is the main font, for headlines and body copy alike (the owner asked for "a simpler main font, bold but
// more approachable", 7 Dec 2026). From the design handover: Unbounded for the brand marks only (the wordmark, the
// roundel, the stickers); Caveat for the name-tag sticker. Kickers and datelines were Space Mono until 8 Dec 2026 and
// are Figtree now (the owner: "change the mono font to this"), so Space Mono isn't loaded. Each is a variable font,
// and the browser only downloads the subsets (Latin, Latin Extended…) a page actually uses.
import "@fontsource-variable/unbounded/wght.css";
import "@fontsource-variable/figtree/wght.css";
import "@fontsource-variable/caveat/wght.css";
// Stand-ins for Figtree while it loads, sized to take the same room, so the headline doesn't re-wrap when it arrives.
import "./font-fallbacks.css";
import "./styles.css";
