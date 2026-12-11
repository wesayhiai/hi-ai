// /api/status: the one question every page asks when it loads.
//
// GET → {live, place}: whether the AI calls are on for this deploy (if not, the plan page gives the plan from the
//       answers alone and never calls the assistant), and a guess at where the visitor works from their connection's
//       country, to pre-select where they work. Nothing is kept or logged.
//
// It lives apart from the AI calls so that it has its own per-IP limit. Netlify counts a limit per function, and while
// this was GET /api/plan, every page view used up one of a visitor's ten plan requests a minute: someone who clicked
// through ten pages lost the written plan until the minute was up (seen on live, 9 Dec 2026). The same holds for
// /api/assist now. It calls nobody and costs nothing, so its limit is loose; it is there only to stop a flood of
// function calls.
import type { Config, Context } from "@netlify/functions";
import { placeFor } from "../../src/plan/engine.js";
import { settings } from "../lib/claude.mjs";
import { json } from "../lib/http.mjs";

export default async (_req: Request, context: Context) =>
  json({ live: settings().live, place: placeFor(context.geo?.country?.code, context.geo?.subdivision?.code) });

export const config: Config = {
  path: "/api/status",
  method: ["GET"],
  rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
