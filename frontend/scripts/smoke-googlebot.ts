// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Post-deploy smoke: fetch key URLs as Googlebot smartphone and assert the
 * initial HTML is indexable (200, h1, self-canonical, no noindex, no Vercel
 * challenge / paused page). City almanac URLs also assert Dataset
 * temporalCoverage is within ±1 day of city-local today.
 *
 *   SMOKE_BASE_URL=https://inner-light.live npm run smoke:googlebot
 */
import { civilDateInZone } from "@/features/panchang/lib/civilTime";
import { CANONICAL_ORIGIN } from "@/lib/seo/pageMetadata";
import { getAlmanacCity } from "@/shared/config/cities";

/** Googlebot smartphone UA (Search Console mobile crawler). */
export const GOOGLEBOT_SMARTPHONE_UA =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/W.X.Y.Z Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

export const SMOKE_CHOGHADIYA_CITY_SLUGS = [
  "sharjah",
  "hamilton",
  "las-vegas",
  "nottingham",
  "los-angeles",
  "gold-coast",
  "muscat",
  "irving",
  "houston",
  "jodhpur",
  "varanasi",
  "delhi",
  "sugar-land",
  "markham",
  "milton-keynes",
  "ottawa",
] as const;

export const SMOKE_PANCHANG_CITY_SLUGS = [
  "hamilton",
  "delhi",
  "sharjah",
  "los-angeles",
  "gurugram",
  "mumbai",
  "london",
  "new-york",
  "kolkata",
  "leeds",
  "sacramento",
  "orlando",
] as const;

const SMOKE_CHOGHADIYA_CITY_PATHS = SMOKE_CHOGHADIYA_CITY_SLUGS.map(
  (slug) => `/panchang/choghadiya/${slug}` as const,
);

const SMOKE_PANCHANG_CITY_PATHS = SMOKE_PANCHANG_CITY_SLUGS.map(
  (slug) => `/panchang/${slug}` as const,
);

/** Indexable routes exercised after each production deploy. */
export const SMOKE_PATHS = [
  "/",
  "/panchang",
  "/astrology/horoscope",
  "/astrology/compatibility/libra-pisces",
  "/astrology/compatibility/aries-aquarius",
  "/learn/yoga",
  "/astrology/ascendant-calculator",
  "/panchang/choghadiya",
  "/panchang/choghadiya/cities",
  ...SMOKE_CHOGHADIYA_CITY_PATHS,
  ...SMOKE_PANCHANG_CITY_PATHS,
] as const;

const PANCHANG_HUB_SEGMENTS = new Set(["choghadiya", "rahu-kaal", "abhijit-muhurta", "cities"]);

const CHALLENGE_MARKERS = [
  /vercel.*security.*checkpoint/i,
  /just a moment\.\.\./i,
  /attention required/i,
  /enable javascript and cookies to continue/i,
  /_vercel_challenge/i,
  /this deployment is paused/i,
  /deployment.*paused/i,
  /project.*paused/i,
];

type SmokeFailure = { path: string; reason: string };

export type CityAlmanacRoute = { kind: "panchang" | "choghadiya"; slug: string };

export function parseCityAlmanacSmokePath(path: string): CityAlmanacRoute | null {
  const normalized = path.replace(/\/$/, "") || "/";
  const choghadiya = /^\/panchang\/choghadiya\/([^/]+)$/.exec(normalized);
  if (choghadiya) {
    const slug = choghadiya[1];
    if (slug === "cities") return null;
    return { kind: "choghadiya", slug };
  }
  const panchang = /^\/panchang\/([^/]+)$/.exec(normalized);
  if (panchang) {
    const slug = panchang[1];
    if (PANCHANG_HUB_SEGMENTS.has(slug)) return null;
    return { kind: "panchang", slug };
  }
  return null;
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function extractCanonical(html: string): string | null {
  const patterns = [
    /rel="canonical"\s+href="([^"]+)"/i,
    /href="([^"]+)"\s+rel="canonical"/i,
    /rel=\\"canonical\\",\\"href\\":\\"([^\\"]+)\\"/i,
    /"canonical"\s*:\s*"(https?:\/\/[^"]+|\/[^"]*)"/i,
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

function extractH1(html: string): string {
  const m = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  return m ? stripTags(m[1]) : "";
}

export function extractTemporalCoverage(html: string): string | null {
  const m = html.match(/"temporalCoverage"\s*:\s*"(\d{4}-\d{2}-\d{2})"/);
  return m?.[1] ?? null;
}

export function isoDateDiffDays(a: string, b: string): number {
  const aMs = Date.parse(`${a}T12:00:00.000Z`);
  const bMs = Date.parse(`${b}T12:00:00.000Z`);
  if (Number.isNaN(aMs) || Number.isNaN(bMs)) return Number.POSITIVE_INFINITY;
  return Math.round((aMs - bMs) / 86_400_000);
}

function hasNoindex(html: string): boolean {
  if (/name="robots"[^>]*content="[^"]*noindex/i.test(html)) return true;
  if (/content="[^"]*noindex[^"]*"[^>]*name="robots"/i.test(html)) return true;
  if (/name=\\"robots\\",\\"content\\":\\"[^\\"]*noindex/i.test(html)) return true;
  if (/\\"robots\\":\{[^}]*"index"\s*:\s*false/i.test(html)) return true;
  return false;
}

function hasChallengeOrPaused(html: string): boolean {
  return CHALLENGE_MARKERS.some((re) => re.test(html));
}

function expectedCanonical(baseOrigin: string, path: string): string {
  if (path === "/") return baseOrigin;
  return `${baseOrigin}${path}`;
}

function canonicalMatches(found: string, expected: string): boolean {
  const normalize = (u: string) => u.replace(/\/$/, "") || u;
  return normalize(found) === normalize(expected);
}

function assertCityTemporalCoverage(
  path: string,
  html: string,
  at: Date = new Date(),
): SmokeFailure | null {
  const route = parseCityAlmanacSmokePath(path);
  if (!route) return null;
  const city = getAlmanacCity(route.slug);
  if (!city) {
    return { path, reason: `unknown almanac city slug ${route.slug}` };
  }
  const embedded = extractTemporalCoverage(html);
  if (!embedded) {
    return { path, reason: "missing temporalCoverage (YYYY-MM-DD) in initial HTML" };
  }
  const localToday = civilDateInZone(city.timezone, at);
  const diff = Math.abs(isoDateDiffDays(embedded, localToday));
  if (diff > 1) {
    return {
      path,
      reason: `temporalCoverage ${embedded} (want ${localToday} ±1 day for ${city.timezone})`,
    };
  }
  return null;
}

export async function smokeOne(
  baseOrigin: string,
  path: string,
  fetchImpl: typeof fetch = fetch,
  at: Date = new Date(),
): Promise<SmokeFailure | null> {
  const url = path === "/" ? `${baseOrigin}/` : `${baseOrigin}${path}`;
  let res: Response;
  try {
    res = await fetchImpl(url, {
      redirect: "follow",
      headers: { "user-agent": GOOGLEBOT_SMARTPHONE_UA, accept: "text/html" },
    });
  } catch (err) {
    return { path, reason: `fetch failed: ${err instanceof Error ? err.message : String(err)}` };
  }
  if (res.status !== 200) {
    return { path, reason: `status ${res.status} (want 200)` };
  }
  const html = await res.text();
  if (!html.trim()) {
    return { path, reason: "empty body" };
  }
  if (hasChallengeOrPaused(html)) {
    return { path, reason: "Vercel challenge or paused deployment page" };
  }
  const h1 = extractH1(html);
  if (!h1) {
    return { path, reason: "missing or empty h1 in initial HTML" };
  }
  const canonical = extractCanonical(html);
  if (!canonical) {
    return { path, reason: "missing canonical in initial HTML" };
  }
  const expected = expectedCanonical(baseOrigin, path);
  if (!canonicalMatches(canonical, expected)) {
    return { path, reason: `canonical ${canonical} (want ${expected})` };
  }
  if (hasNoindex(html)) {
    return { path, reason: "robots noindex present (want indexable)" };
  }
  const freshness = assertCityTemporalCoverage(path, html, at);
  if (freshness) return freshness;
  return null;
}

async function main(): Promise<void> {
  const base = (process.env.SMOKE_BASE_URL?.trim() || CANONICAL_ORIGIN).replace(/\/$/, "");
  console.log(`Googlebot smartphone smoke against ${base} (${SMOKE_PATHS.length} URLs)`);
  const failures: SmokeFailure[] = [];
  for (const path of SMOKE_PATHS) {
    const fail = await smokeOne(base, path);
    if (fail) {
      failures.push(fail);
      console.error(`FAIL ${fail.path}: ${fail.reason}`);
    } else {
      console.log(`ok   ${path}`);
    }
  }
  if (failures.length > 0) {
    console.error(`\nSmoke failed: ${failures.length}/${SMOKE_PATHS.length} URL(s).`);
    process.exit(1);
  }
  console.log(`\nSmoke passed: ${SMOKE_PATHS.length}/${SMOKE_PATHS.length}.`);
}

const isMain =
  typeof process !== "undefined" &&
  process.argv[1] &&
  /smoke-googlebot\.(ts|js|mjs|cjs)$/.test(process.argv[1].replace(/\\/g, "/"));

if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}