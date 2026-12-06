// What every HI AI function does to a request before trusting it: same-site only, JSON only, a size limit. Shared by
// /api/plan and /api/situation so the two can't drift apart. Nothing here logs a request's body.

/* A JSON reply that browsers and proxies never cache. */
export const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/* Read a POST's JSON body, refusing other sites, other content types and bodies over max characters.
   Returns {ok: true, body} or {ok: false, res}, where res is the reply to send (always {error: "invalid"}). */
export async function readJsonPost(req, max) {
  // Same-site only: browsers send Origin on a POST, and other sites have no business here.
  const origin = req.headers.get("origin");
  if (origin) {
    let host = "";
    try {
      host = new URL(origin).host;
    } catch {
      host = ""; // A malformed Origin is treated as another site.
    }
    if (host !== new URL(req.url).host) return { ok: false, res: json({ error: "invalid" }, 403) };
  }
  if (!(req.headers.get("content-type") || "").startsWith("application/json")) return { ok: false, res: json({ error: "invalid" }, 415) };
  const raw = await req.text();
  if (raw.length > max) return { ok: false, res: json({ error: "invalid" }, 413) };
  try {
    return { ok: true, body: JSON.parse(raw) };
  } catch {
    return { ok: false, res: json({ error: "invalid" }, 400) };
  }
}

/* The visitor's languages from the Accept-Language header, best first, for languageFor() in the engine. */
export const acceptLanguages = req => (req.headers.get("accept-language") || "")
  .split(",").map(part => part.split(";")[0].trim()).filter(Boolean).slice(0, 10);
