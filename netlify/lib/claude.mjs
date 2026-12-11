// Calling Claude for /api/assist, /api/plan and /api/situation: the settings (ai.config.json plus the environment variables that override it), the
// client, and what a call cost. Adapted from Shake It Local's helper.
//
// Environment (Netlify, scope Functions):
//   ANTHROPIC_API_KEY    the owner's key. Without it written plans are off and the page hides the button.
//   ANTHROPIC_BASE_URL   only for local tests against scripts/fake-anthropic.mjs; leave unset otherwise.
//   AI_MODEL             overrides ai.config.json's model.
//   AI_MONTHLY_CAP_USD   overrides the monthly spend cap (US$).
//   AI_DAILY_PLAN_CAP    overrides how many plans a day, at most.
//   AI_DAILY_SITUATION_CAP  overrides how many situations (the home page box) a day, at most.
//   AI_DAILY_ASSIST_CAP  overrides how many plan assistant calls (/api/assist) a day, at most.
//   AI_OFF               "1" turns every AI call off; the rest of the site is unaffected.

import Anthropic from "@anthropic-ai/sdk";
import base from "../../ai.config.json" with { type: "json" };

const num = (v, fallback) => {
  const n = Number(v);
  return v !== undefined && v !== "" && Number.isFinite(n) && n >= 0 ? n : fallback;
};

/* The settings for this deploy, read fresh each call (environment variables can change without a redeploy). */
export function settings(env = process.env) {
  const off = env.AI_OFF === "1";
  const apiKey = off ? "" : env.ANTHROPIC_API_KEY || "";
  return Object.freeze({
    ...base,
    model: env.AI_MODEL || base.model,
    monthlyCapUsd: num(env.AI_MONTHLY_CAP_USD, base.monthlyCapUsd),
    dailyPlanCap: num(env.AI_DAILY_PLAN_CAP, base.dailyPlanCap),
    dailySituationCap: num(env.AI_DAILY_SITUATION_CAP, base.dailySituationCap),
    dailyAssistCap: num(env.AI_DAILY_ASSIST_CAP, base.dailyAssistCap),
    apiKey,
    baseURL: env.ANTHROPIC_BASE_URL || undefined,
    off,
    live: !!apiKey,
  });
}

let client = null, clientKey = "";
/* One client per key, reused while the function stays warm. null when there's no key. */
export function getClient(cfg) {
  if (!cfg.live) return null;
  const k = cfg.apiKey + (cfg.baseURL || "");
  if (!client || clientKey !== k) {
    client = new Anthropic({ apiKey: cfg.apiKey, baseURL: cfg.baseURL, timeout: 25_000, maxRetries: 1 });
    clientKey = k;
  }
  return client;
}

/* US$ for one answer's usage. An unknown model is priced as Opus, so the cap errs on the safe side. */
export function costUsd(cfg, model, usage) {
  if (!usage) return 0;
  const p = cfg.prices[model] || cfg.prices[Object.keys(cfg.prices).find(m => String(model).startsWith(m))] || cfg.prices["claude-opus-5-5"];
  return ((usage.input_tokens || 0) * p.in + (usage.output_tokens || 0) * p.out
    + (usage.cache_read_input_tokens || 0) * p.cacheRead + (usage.cache_creation_input_tokens || 0) * p.cacheWrite) / 1e6;
}

/* A short name for what went wrong, for the logs (never with the visitor's answers) and to pick the page's message.
   Most specific first. "no-credit": the Anthropic account needs topping up. */
export const errorKind = err => (err instanceof Anthropic.APIError && /credit balance/i.test(String(err.message)) ? "no-credit"
  : err instanceof Anthropic.RateLimitError ? "rate-limited"
  : err instanceof Anthropic.AuthenticationError ? "bad-key"
  : err instanceof Anthropic.PermissionDeniedError ? "no-permission"
  : err instanceof Anthropic.BadRequestError ? "bad-request"
  : err instanceof Anthropic.InternalServerError ? "anthropic-down"
  : err instanceof Anthropic.APIConnectionError ? "no-connection"
  : err instanceof Anthropic.APIError ? `api-${err.status}` : "error");

/* What the visitor is told for each kind: busy (try again soon) or error. */
export const pageError = kind => (["rate-limited", "anthropic-down", "no-connection", "api-529"].includes(kind) ? "busy" : "error");
export { Anthropic };
