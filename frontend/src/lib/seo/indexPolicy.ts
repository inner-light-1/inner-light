/**
 * SEO FROZEN until 2027-02-15 — changes require seo-manifest + SEO-CHANGELOG entry.
 *
 * Single source of truth for indexability.
 * Sitemap generators and pageMetadata both call shouldIndex(path).
 *
 * Almanac city today pages: indexed when city-depth prose clears the floor
 * or the city has Search Console demand. Day variants redirect to the today
 * URL with ?date= and are never indexed.
 *
 * Compatibility: every pairs.json reading that clears the word floor is
 * indexable (full 78-pair grid).
 */

import { allPairReadings, hasPairReading } from "@/features/daily/pairsData";
import { isHiddenFromFestivalLists } from "@/features/guides/content/removedGuides";
import { cityDepthProseForIndex } from "@/features/panchang/lib/cityDepth";
import {
  GSC_IMPRESSION_CITY_SET,
  GSC_IMPRESSION_PATH_SET,
} from "@/lib/seo/gscImpressionAllowlist";
import {
  CORE_CHOGHADIYA_CITIES,
  CORE_PANCHANG_CITIES,
  RECOVERY_CORE_MODE,
  isRecoveryCorePath,
} from "@/lib/seo/recoveryCore";
import { WORD_COUNT_FLOORS } from "@/lib/seo/wordCountFloors";
import { isThinTemplate } from "@/lib/seo/wordFloorPolicy";

/** When true, only RECOVERY_CORE_PATHS are indexable / in the sitemap. */
export { RECOVERY_CORE_MODE };

export { WORD_COUNT_FLOORS };

/**
 * Warm subset for CI / almanac prebuild windows (not the full index set).
 * Indexability uses depth floor ∪ GSC cities via isIndexableAlmanacCity.
 */
export const INDEXABLE_CITIES = [
  "delhi",
  "mumbai",
  "kolkata",
  "chennai",
  "hyderabad",
  "bangalore",
  "pune",
  "gold-coast",
  "hamilton",
  "las-vegas",
  "los-angeles",
  "nottingham",
  "new-york",
  "london",
  "toronto",
  "houston",
  "sharjah",
  "irving",
  "gurugram",
  "jodhpur",
  "kanpur",
  "newcastle",
  "varanasi",
  "milton-keynes",
  "leeds",
  "markham",
  "chicago",
  "san-francisco",
  "dallas",
  "atlanta",
  "seattle",
  "washington-dc",
  "boston",
  "philadelphia",
  "phoenix",
  "san-diego",
  "birmingham",
  "manchester",
  "glasgow",
  "vancouver",
  "montreal",
  "calgary",
  "ottawa",
  "sydney",
  "melbourne",
  "brisbane",
  "sugar-land",
  "sacramento",
  "orlando",
] as const;

/** All pair keys with a complete pairs.json reading (sorted). */
export const COMPATIBILITY_INDEX_PAIRS = Object.keys(allPairReadings()).sort();

const PREBUILD_CITY_SET = new Set<string>(INDEXABLE_CITIES);
const COMPAT_PAIR_SET = new Set<string>(COMPATIBILITY_INDEX_PAIRS);

const HOROSCOPE_INDEX_SECTIONS = new Set(["", "weekly", "monthly"]);
const HOROSCOPE_GUIDE_SECTIONS = new Set([
  "personality",
  "friendship",
  "lifestyle",
  "spirituality",
  "dates",
]);

const PANCHANG_HUB_SLUGS = new Set([
  "cities",
  "rahu-kaal",
  "abhijit-muhurta",
  "choghadiya",
]);

function normalizePath(path: string): string {
  if (!path) return "/";
  try {
    if (path.startsWith("http://") || path.startsWith("https://")) {
      path = new URL(path).pathname;
    }
  } catch {
    // keep as-is
  }
  const bare = path.split("?")[0].split("#")[0];
  if (bare.length > 1 && bare.endsWith("/")) return bare.slice(0, -1);
  return bare || "/";
}

function wordCount(text: string): number {
  return text
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean).length;
}

/** True when city-depth prose meets the editorial floor (UI/catalog only). */
export function cityClearsDepthFloor(slug: string): boolean {
  return wordCount(cityDepthProseForIndex(slug)) >= WORD_COUNT_FLOORS.panchangCity;
}

/**
 * City today URL may enter the index / sitemap.
 * Depth prose ≥ floor, or proven GSC demand.
 */
export function isIndexableAlmanacCity(slug: string): boolean {
  return cityClearsDepthFloor(slug) || GSC_IMPRESSION_CITY_SET.has(slug);
}

/** Cities warmed in CI almanac prebuild (keeps window runtime bounded). */
export function shouldPrebuildAlmanacCity(slug: string): boolean {
  return PREBUILD_CITY_SET.has(slug) || GSC_IMPRESSION_CITY_SET.has(slug);
}

function almanacDayVariantSlug(p: string): string | null {
  const match = p.match(
    /^\/panchang\/(?:choghadiya\/)?([a-z0-9-]+)\/(yesterday|tomorrow|today)$/,
  );
  return match ? match[1] : null;
}

/**
 * Whether the path should be indexed (sitemap + robots index).
 * noindex,follow is applied when this returns false; robots.txt stays open.
 */
export function shouldIndex(path: string): boolean {
  const p = normalizePath(path);

  // Day variants: always noindex,follow (canonical → today city page).
  if (almanacDayVariantSlug(p)) {
    return false;
  }

  // Recovery: hard allowlist of 50–80 core URLs (GSC winners + unique tools).
  if (RECOVERY_CORE_MODE) {
    return isRecoveryCorePath(p);
  }

  // Per-nakshatra guides (/learn/nakshatra/[slug]) are gated by the word floor
  // in isThinTemplate (WORD_COUNT_FLOORS.nakshatra), like other learn templates.

  // Past-year festival guides redirect away; temporary rewrite drafts stay noindex.
  const guideSlug = p.match(/^\/guides\/([a-z0-9-]+)$/);
  if (guideSlug && isHiddenFromFestivalLists(guideSlug[1])) return false;

  // City today pages: depth allowlist ∪ cities with proven GSC demand.
  const panchangCity = p.match(/^\/panchang\/([a-z0-9-]+)$/);
  if (panchangCity && !PANCHANG_HUB_SLUGS.has(panchangCity[1])) {
    return isIndexableAlmanacCity(panchangCity[1]);
  }
  const choghCity = p.match(/^\/panchang\/choghadiya\/([a-z0-9-]+)$/);
  if (choghCity && choghCity[1] !== "cities") {
    return isIndexableAlmanacCity(choghCity[1]);
  }

  // Never noindex a non-almanac URL that already has Search Console impressions.
  if (GSC_IMPRESSION_PATH_SET.has(p)) return true;

  if (!shouldIndexByPolicy(p)) return false;

  // Thin templates stay out of the index until real prose lands (unless GSC above).
  if (isThinTemplate(p)) return false;

  return true;
}

/** Wave-1 allowlists / merges without word-floor gating. */
function shouldIndexByPolicy(p: string): boolean {
  if (p.startsWith("/widgets/") && p !== "/widgets") return false;

  if (p === "/blog/example") return false;

  const horo = p.match(/^\/astrology\/horoscope\/([a-z]+)(?:\/([a-z-]+))?$/);
  if (horo) {
    const section = horo[2] ?? "";
    if (section === "yesterday" || section === "tomorrow") return false;
    if (HOROSCOPE_GUIDE_SECTIONS.has(section)) return false;
    if (HOROSCOPE_INDEX_SECTIONS.has(section)) return true;
    return false;
  }
  if (p === "/astrology/horoscope") return true;

  if (/^\/astrology\/signs\/[a-z]+$/.test(p)) return true;

  if (p === "/astrology/compatibility") return true;
  const pair = p.match(/^\/astrology\/compatibility\/([a-z]+-[a-z]+)$/);
  if (pair) return hasPairReading(pair[1]);
  if (p.startsWith("/astrology/compatibility/")) return false;

  if (p === "/panchang") return true;
  if (p === "/panchang/cities") return true;
  if (p === "/panchang/rahu-kaal") return true;
  if (p === "/panchang/abhijit-muhurta") return true;
  if (p === "/panchang/choghadiya") return true;
  if (p === "/panchang/choghadiya/cities") return true;

  return true;
}

const CORE_PANCHANG_CITY_SET = new Set<string>(CORE_PANCHANG_CITIES);
const CORE_CHOGHADIYA_CITY_SET = new Set<string>(CORE_CHOGHADIYA_CITIES);

export function isPanchangIndexCity(slug: string): boolean {
  if (RECOVERY_CORE_MODE) return CORE_PANCHANG_CITY_SET.has(slug);
  return isIndexableAlmanacCity(slug);
}

export function isChoghadiyaIndexCity(slug: string): boolean {
  if (RECOVERY_CORE_MODE) return CORE_CHOGHADIYA_CITY_SET.has(slug);
  return isIndexableAlmanacCity(slug);
}

export function isCompatibilityIndexPair(param: string): boolean {
  return hasPairReading(param) && COMPAT_PAIR_SET.has(param);
}
