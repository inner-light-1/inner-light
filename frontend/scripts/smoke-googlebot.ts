// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Post-deploy smoke: fetch key URLs as Googlebot smartphone and assert the
 * initial HTML is indexable (200, h1, self-canonical, no noindex, no Vercel
 * challenge / paused page). Does not change any page.
 *
 *   SMOKE_BASE_URL=https://inner-light.live npm run smoke:googlebot
 */
import { CANONICAL_ORIGIN } from "@/lib/seo/pageMetadata";

/** Googlebot smartphone UA (Search Console mobile crawler). */
export const GOOGLEBOT_SMARTPHONE_UA =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/W.X.Y.Z Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

/** Twelve high-traffic indexable routes. Keep paths absolute from site root. */
export const SMOKE_PATHS = [
  "/",
  "/learn",
  "/numerology",
  "/astrology/moon-phase",
  "/astrology/birth-chart",
  "/astrology/synastry",
  "/astrology/retrogrades-today",
  "/astrology/horoscope",
  "/panchang",
  "/festivals",
  "/blog/diwali-2026-lakshmi-puja-time-by-city",
  "/guides/dhanteras",
] as const;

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

export async function smokeOne(
  baseOrigin: string,
  path: string,
  fetchImpl: typeof fetch = fetch,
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
    return { path, reason: "robots noindex present" };
  }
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
