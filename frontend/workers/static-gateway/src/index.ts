/**
 * Tiny gateway Worker in front of the static export (`out/`).
 *
 * Invoked only for paths listed in `assets.run_worker_first` (wrangler.static.jsonc)
 * and for non-GET/HEAD requests; every other GET is answered by the static-assets
 * layer without running this code.
 *
 * Responsibilities:
 *   1. POST /api/newsletter  -> Buttondown (secret BUTTONDOWN_API_KEY).
 *   2. POST /api/internal/revalidate + GET /api/internal/social-feed
 *      -> n8n compatibility (secret INTERNAL_API_KEY).
 *   3. Regex redirects that Cloudflare `_redirects` cannot express:
 *        /guides|blog/<slug>-YYYY-MM-DD  -> /guides|blog/<slug>   (301)
 *        React-key leaks (/panchang:Panchang) -> clean path       (301)
 *   4. GET /panchang/{city} and /panchang/choghadiya/{city} (exact city slugs) ->
 *      serve static HTML but rewrite stale Dataset temporalCoverage when prebuilt
 *      `/data/almanac/...` JSON for city-local today is present (static export
 *      embeds dates at build time). Post-deploy smoke asserts freshness ±1 day.
 *      **Scheduled deploy must run daily** (deploy-static.yml cron) so builds and
 *      almanac JSON stay aligned with city-local today.
 *   5. Everything else -> env.ASSETS.fetch(request).
 *
 * www -> apex is NOT done here (would force Worker invocation for every request);
 * use a Cloudflare Redirect Rule (see public/_redirects header).
 */
import { civilDateInZone } from "../../../src/features/panchang/lib/civilTime";
import { getAlmanacCity } from "../../../src/shared/config/cities";
import { isValidNewsletterEmail } from "../../../src/shared/lib/newsletterEmail";

import type { Env } from "./env";
import { handleRevalidate, handleSocialFeed } from "./internal";

export type { Env };

const BUTTONDOWN_SUBSCRIBERS_URL = "https://api.buttondown.email/v1/subscribers";

type JsonRecord = Record<string, unknown>;

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
} as const;

function json(body: unknown, status = 200, extra?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, ...extra } });
}

function subscriberAlreadyExists(status: number, payload: JsonRecord | null): boolean {
  if (status === 409) return true;
  if (status !== 400 || !payload) return false;
  const detail = payload.detail ?? payload.error ?? payload.message;
  if (typeof detail === "string") {
    return /already|exist/i.test(detail);
  }
  if (Array.isArray(detail)) {
    return detail.some((item) => typeof item === "string" && /already|exist/i.test(item));
  }
  return false;
}

async function handleNewsletter(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body." }, 400);
  }

  const rawEmail =
    body !== null && typeof body === "object" && "email" in body && typeof (body as JsonRecord).email === "string"
      ? (body as JsonRecord).email
      : "";
  const email = typeof rawEmail === "string" ? rawEmail.trim() : "";

  if (!isValidNewsletterEmail(email)) {
    return json({ error: "Enter a valid email address." }, 400);
  }

  const apiKey = env.BUTTONDOWN_API_KEY?.trim();
  if (!apiKey) {
    return json(
      {
        error:
          "Newsletter signup is not configured yet. Set the BUTTONDOWN_API_KEY secret on the Worker (wrangler secret put BUTTONDOWN_API_KEY).",
      },
      503,
    );
  }

  let upstream: Response;
  try {
    upstream = await fetch(BUTTONDOWN_SUBSCRIBERS_URL, {
      method: "POST",
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, tags: ["inner-light-web"] }),
    });
  } catch {
    return json({ error: "Could not reach the newsletter service." }, 502);
  }

  let payload: JsonRecord | null = null;
  try {
    const parsed: unknown = await upstream.json();
    if (parsed !== null && typeof parsed === "object") {
      payload = parsed as JsonRecord;
    }
  } catch {
    payload = null;
  }

  if (upstream.status === 200 || upstream.status === 201) {
    return json({ ok: true, message: "Check your inbox to confirm your subscription." });
  }

  if (subscriberAlreadyExists(upstream.status, payload)) {
    return json({ ok: true, message: "You are already on the list." });
  }

  return json(
    { error: "Could not add this email. Try again later." },
    upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502,
  );
}

/** Same pattern as the old next.config datedSlugRedirects (anchored at path end). */
const DATED_SLUG = /^\/(guides|blog)\/(.+)-\d{4}-\d{2}-\d{2}\/?$/;

/** Paths that used to be leaked as `<path>:<label>` from React list keys. */
const PANCHANG_HUB_SEGMENTS = new Set(["choghadiya", "rahu-kaal", "abhijit-muhurta", "cities"]);

type CityAlmanacRoute = { kind: "panchang" | "choghadiya"; slug: string };

function parseCityAlmanacRoute(pathname: string): CityAlmanacRoute | null {
  const path = pathname.replace(/\/$/, "") || "/";
  const choghadiya = /^\/panchang\/choghadiya\/([^/]+)$/.exec(path);
  if (choghadiya) {
    const slug = choghadiya[1];
    if (slug === "cities") return null;
    return { kind: "choghadiya", slug };
  }
  const panchang = /^\/panchang\/([^/]+)$/.exec(path);
  if (panchang) {
    const slug = panchang[1];
    if (PANCHANG_HUB_SEGMENTS.has(slug)) return null;
    return { kind: "panchang", slug };
  }
  return null;
}

function extractTemporalCoverage(html: string): string | null {
  const m = html.match(/"temporalCoverage"\s*:\s*"(\d{4}-\d{2}-\d{2})"/);
  return m?.[1] ?? null;
}

function isoDateDiffDays(a: string, b: string): number {
  const aMs = Date.parse(`${a}T12:00:00.000Z`);
  const bMs = Date.parse(`${b}T12:00:00.000Z`);
  if (Number.isNaN(aMs) || Number.isNaN(bMs)) return Number.POSITIVE_INFINITY;
  return Math.round((aMs - bMs) / 86_400_000);
}

async function serveCityAlmanacWithFreshness(
  request: Request,
  env: Env,
  route: CityAlmanacRoute,
): Promise<Response> {
  const city = getAlmanacCity(route.slug);
  if (!city) return env.ASSETS.fetch(request);

  const assetRes = await env.ASSETS.fetch(request);
  if (request.method === "HEAD" || !assetRes.ok) return assetRes;

  const html = await assetRes.text();
  const embedded = extractTemporalCoverage(html);
  const passthrough = () =>
    new Response(html, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers: assetRes.headers,
    });

  if (!embedded) return passthrough();

  const localToday = civilDateInZone(city.timezone);
  if (Math.abs(isoDateDiffDays(embedded, localToday)) <= 1) {
    return passthrough();
  }

  const jsonPath = `/data/almanac/${route.kind}/${route.slug}/${localToday}.json`;
  const jsonRequest = new Request(new URL(jsonPath, request.url).toString(), {
    method: "GET",
    headers: request.headers,
  });
  const jsonRes = await env.ASSETS.fetch(jsonRequest);
  if (!jsonRes.ok) {
    // Stale HTML: rely on daily redeploy + post-deploy smoke to catch gaps.
    return passthrough();
  }

  let freshHtml = html.replaceAll(`"temporalCoverage":"${embedded}"`, `"temporalCoverage":"${localToday}"`);
  if (freshHtml === html) {
    freshHtml = html.replace(
      /"temporalCoverage"\s*:\s*"\d{4}-\d{2}-\d{2}"/,
      `"temporalCoverage":"${localToday}"`,
    );
  }

  const headers = new Headers(assetRes.headers);
  headers.set("Cache-Control", "public, max-age=300, s-maxage=300");
  return new Response(freshHtml, { status: assetRes.status, statusText: assetRes.statusText, headers });
}

const KEY_LEAK_TARGETS = new Set([
  "/astrology/synastry",
  "/numerology",
  "/numerology/life-path-calculator",
  "/astrology/birth-chart",
  "/astrology/western-natal-chart",
  "/astrology/horoscope",
  "/panchang",
  "/panchang/choghadiya",
  "/panchang/rahu-kaal",
  "/panchang/abhijit-muhurta",
]);

function legacyRedirect(url: URL): Response | null {
  const dated = DATED_SLUG.exec(url.pathname);
  if (dated) {
    return Response.redirect(`${url.origin}/${dated[1]}/${dated[2]}${url.search}`, 301);
  }

  let decoded = url.pathname;
  try {
    decoded = decodeURIComponent(url.pathname);
  } catch {
    // keep raw pathname
  }
  const colon = decoded.indexOf(":");
  if (colon > 0) {
    const clean = decoded.slice(0, colon);
    if (KEY_LEAK_TARGETS.has(clean)) {
      return Response.redirect(`${url.origin}${clean}${url.search}`, 301);
    }
  }
  return null;
}

/**
 * Same-origin proxy for browser calculators. Coolify/Traefik currently drops
 * CORS headers on api.inner-light.live, so the static Worker forwards /api/v1/*
 * server-side (no browser CORS).
 */
async function proxyPublicApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const upstreamOrigin = (env.INNER_LIGHT_API_BASE_URL?.trim() || "https://api.inner-light.live").replace(
    /\/+$/,
    "",
  );
  const target = `${upstreamOrigin}${url.pathname}${url.search}`;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.set("x-forwarded-host", url.host);
  headers.set("x-forwarded-proto", url.protocol.replace(":", ""));

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: "manual",
  };
  if (request.method !== "GET" && request.method !== "HEAD" && request.method !== "OPTIONS") {
    init.body = request.body;
    Object.assign(init, { duplex: "half" });
  }

  let upstream: Response;
  try {
    upstream = await fetch(target, init);
  } catch {
    return json({ error: { code: "upstream_unreachable", message: "API temporarily unavailable.", retryable: true } }, 502);
  }

  const out = new Headers(upstream.headers);
  out.delete("transfer-encoding");
  // Same-origin response — browsers do not need ACAO, but keep cache honest.
  out.set("Cache-Control", out.get("Cache-Control") ?? "no-store");
  return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: out });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/newsletter") {
      return handleNewsletter(request, env);
    }

    if (url.pathname === "/api/internal/revalidate") {
      return handleRevalidate(request, env);
    }

    if (url.pathname === "/api/internal/social-feed") {
      return handleSocialFeed(request, env);
    }

    if (url.pathname.startsWith("/api/v1/")) {
      return proxyPublicApi(request, env);
    }

    if (request.method === "GET" || request.method === "HEAD") {
      const redirect = legacyRedirect(url);
      if (redirect) return redirect;

      const cityRoute = parseCityAlmanacRoute(url.pathname);
      if (cityRoute) {
        return serveCityAlmanacWithFreshness(request, env, cityRoute);
      }
    }

    return env.ASSETS.fetch(request);
  },
};
