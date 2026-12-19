/**
 * SEO FROZEN until 2027-02-15 — changes require seo-manifest + SEO-CHANGELOG entry.
 *
 * Recovery core: only these paths are indexable and in the sitemap.
 * Everything else is noindex (canonical to parent) or 301-merged.
 * Built from GSC Pages.csv winners + unique-value tools/guides (2026-12-05).
 * 2026-12-15 seo-freeze: restored curated city URLs that previously ranked.
 *
 * Pure module (no fs / data imports) so client components can filter links.
 */

/** When true, only RECOVERY_CORE_PATHS are indexable / in the sitemap. */
export const RECOVERY_CORE_MODE = true;

const SITE_HOSTS = new Set(["inner-light.live", "www.inner-light.live"]);

/** Choghadiya city today pages — GSC demand first. */
export const CORE_CHOGHADIYA_CITIES = [
  "sharjah",
  "hamilton",
  "los-angeles",
  "nottingham",
  "gold-coast",
  "las-vegas",
  "muscat",
  "irving",
  "houston",
  "varanasi",
  "jodhpur",
  "delhi",
  "sugar-land",
  "markham",
  "milton-keynes",
  "ottawa",
] as const;

/** Panchang city today pages — GSC + primary metros. */
export const CORE_PANCHANG_CITIES = [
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

/** Exact pathnames that remain indexable (no trailing slash). */
export const RECOVERY_CORE_PATHS = [
  "/",
  "/about",
  "/methodology",
  "/author/aanukul-mishra",
  "/contact",
  "/embed",
  "/widgets",
  "/festivals",

  "/panchang",
  "/panchang/cities",
  "/panchang/choghadiya",
  "/panchang/choghadiya/cities",
  "/panchang/rahu-kaal",
  "/panchang/abhijit-muhurta",

  "/astrology/2027-calendar",
  "/astrology/moon-phase",
  "/astrology/retrogrades-today",
  "/astrology/transit-calendar",
  "/astrology/horoscope",
  "/astrology/compatibility",

  "/astrology/birth-chart",
  "/astrology/western-natal-chart",
  "/astrology/moon-sign-calculator",
  "/astrology/sun-sign-calculator",
  "/astrology/ascendant-calculator",
  "/tools/planetary-positions",
  "/tools/moon-nakshatra",
  "/tools/degrees-to-nakshatra",
  "/tools/vimshottari-dasha",
  "/numerology",
  "/numerology/life-path-calculator",

  "/learn",
  "/learn/sidereal-vs-tropical",
  "/learn/houses",
  "/learn/how-to-read-a-vedic-chart",
  "/learn/panchang",
  "/learn/nakshatras",
  "/learn/choghadiya",
  "/learn/transits",

  "/blog",
  "/blog/ashta-koota-bhakoot-from-moon-signs",
  "/blog/best-free-natal-chart-calculators-2026",
  "/blog/choghadiya-latitude-day-length",
  "/blog/christmas-2026-astrology-capricorn-season",
  "/blog/dhanteras-2026-puja-time-by-city",
  "/blog/diwali-2026-lakshmi-puja-time-by-city",
  "/blog/eclipses-2026-dates-visibility",
  "/blog/eclipses-2027-dates-visibility",
  "/blog/how-to-read-a-panchang",
  "/blog/how-to-use-choghadiya-today",
  "/blog/life-path-numbers-guide",
  "/blog/mercury-retrograde-scorpio-each-sign",
  "/blog/mercury-retrograde-2026-full-calendar",
  "/blog/mercury-retrograde-october-2026",
  "/blog/mercury-retrograde-2027",
  "/blog/moon-nakshatra-from-longitude",
  "/blog/muhurat-basics-rahu-kaal-and-abhijit",
  "/blog/navratri-2026-dates-ghatasthapana-by-city",
  "/blog/new-year-2027-astrology-intentions-muhurta",
  "/blog/rahu-kaal-weekday-vs-city-sunrise",
  "/blog/rahu-ketu-transit-2026-2028",
  "/blog/sade-sati-explained-with-saturn-stations",
  "/blog/scorpio-season-2026",
  "/blog/vedic-scorpio-season-2026-dates",
  "/blog/vedic-western-sun-sign-difference",
  "/blog/mercury-retrograde-february-2027-each-sign",
  "/blog/basant-panchami-2027-saraswati-puja-muhurat-by-city",
  "/blog/chaitra-navratri-2027-ghatasthapana-by-city",
  "/blog/griha-pravesh-muhurat-2027-usa-uk-canada-india",
  "/blog/akshaya-tritiya-2027-muhurat-by-city",

  "/astrology/compatibility/leo-sagittarius",
  "/astrology/compatibility/aries-leo",
  "/astrology/compatibility/libra-pisces",
  "/astrology/compatibility/aries-aquarius",

  "/learn/yoga",

  "/astrology/horoscope/virgo",
  "/astrology/horoscope/virgo/weekly",
  "/astrology/horoscope/sagittarius",
  "/astrology/horoscope/sagittarius/weekly",
  "/astrology/horoscope/pisces",
  "/astrology/horoscope/aries",

  "/astrology/signs/pisces",
  "/astrology/signs/sagittarius",
  "/astrology/signs/virgo",
  "/astrology/signs/aries",
  "/astrology/signs/leo",
  "/astrology/signs/scorpio",

  ...CORE_CHOGHADIYA_CITIES.map((c) => `/panchang/choghadiya/${c}`),
  ...CORE_PANCHANG_CITIES.map((c) => `/panchang/${c}`),
] as const;

export const RECOVERY_CORE_PATH_SET = new Set<string>(RECOVERY_CORE_PATHS);

export function isRecoveryCorePath(path: string): boolean {
  let p = path;
  try {
    if (p.startsWith("http://") || p.startsWith("https://")) p = new URL(p).pathname;
  } catch {
    /* keep */
  }
  const bare = p.split("?")[0].split("#")[0];
  const normalized =
    bare.length > 1 && bare.endsWith("/") ? bare.slice(0, -1) : bare || "/";
  return RECOVERY_CORE_PATH_SET.has(normalized);
}

/** Parent hub for noindex canonical when a path falls outside the core. */
export function recoveryCanonicalParent(path: string): string {
  const p = path.split("?")[0].split("#")[0].replace(/\/$/, "") || "/";
  if (/^\/panchang\/(?:choghadiya\/)?[a-z0-9-]+\/(yesterday|tomorrow|today)$/.test(p)) {
    return p.replace(/\/(yesterday|tomorrow|today)$/, "");
  }
  if (p.startsWith("/panchang/choghadiya/")) return "/panchang/choghadiya";
  if (p.startsWith("/panchang/") && p !== "/panchang") return "/panchang";
  if (/\/personality$/.test(p) || /\/friendship$/.test(p)) {
    const sign = p.match(/\/horoscope\/([a-z]+)\//)?.[1];
    return sign ? `/astrology/signs/${sign}` : "/astrology/horoscope";
  }
  if (p.startsWith("/astrology/horoscope/")) return "/astrology/horoscope";
  if (p.startsWith("/astrology/compatibility/")) return "/astrology/compatibility";
  if (p.startsWith("/astrology/signs/")) return "/astrology/horoscope";
  if (p.startsWith("/learn/nakshatra/")) return "/learn/nakshatras";
  if (p.startsWith("/learn/")) return "/learn";
  if (p.startsWith("/blog/")) return "/blog";
  if (p.startsWith("/numerology/")) return "/numerology";
  if (p.startsWith("/tools/")) return "/";
  if (p.startsWith("/widgets/")) return "/widgets";
  if (p.startsWith("/guides/")) return "/festivals";
  if (p === "/astrology/calendar-2027") return "/astrology/2027-calendar";
  if (p.startsWith("/astrology/")) return "/astrology/2027-calendar";
  return "/";
}

/**
 * Canonical path for a page that is out of the index: the recovery parent hub
 * when the page itself is not core, otherwise the path unchanged.
 */
export function recoveryCanonicalPath(path: string): string {
  if (!RECOVERY_CORE_MODE || isRecoveryCorePath(path)) return path;
  const parent = recoveryCanonicalParent(path);
  return isRecoveryCorePath(parent) ? parent : path;
}

/** Site-relative href or an absolute inner-light.live URL that lands on a core path. */
export function isCoreLinkHref(href: string): boolean {
  if (/^https?:\/\//i.test(href)) {
    try {
      if (!SITE_HOSTS.has(new URL(href).hostname)) return false;
    } catch {
      return false;
    }
  } else if (!href.startsWith("/")) {
    return false;
  }
  return isRecoveryCorePath(href);
}

/** Drop links whose target is outside RECOVERY_CORE_PATH_SET (no-op when the mode is off). */
export function filterCoreLinks<T extends { href: string }>(links: readonly T[]): T[] {
  if (!RECOVERY_CORE_MODE) return [...links];
  return links.filter((link) => isCoreLinkHref(link.href));
}
