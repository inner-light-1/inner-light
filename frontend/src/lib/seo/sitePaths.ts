import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";

import { isPlaceholderBlogPost } from "@/features/blog/placeholders";
import { hasCompatibilityCopy } from "@/features/daily/copy";
import { compatibilityPairs } from "@/features/daily/pairs";
import { TROPICAL_SIGN_SLUGS } from "@/features/daily/signSlugs";
import { HOROSCOPE_PERIODS } from "@/features/horoscope/dates";
import { horoscopePath } from "@/features/horoscope/paths";
import { FESTIVAL_GUIDES_2026 } from "@/features/guides/content/festivals2026";
import { isHiddenFromFestivalLists } from "@/features/guides/content/removedGuides";
import { LEARN_ARTICLES } from "@/features/learn/catalog";
import { NAKSHATRA_PAGES, nakshatraPagePath } from "@/features/learn/nakshatra/structure";
import { isConcreteAppRouteSegment } from "@/lib/seo/appRouteSegments";
import { shouldIndex } from "@/lib/seo/indexPolicy";
import { isSelfCanonicalPath } from "@/lib/seo/pageMetadata";
import { almanacSitemapPaths } from "@/shared/config/cities";
import {
  CALENDAR_2027_PATH,
  skyEventsFileExists,
  skyEventsForYear,
} from "@/features/sky/lib/skyEvents";

/**
 * Tool and index paths that are App Router pages (not generated from a list).
 * Collection routes below reuse the same modules as generateStaticParams.
 */
export const STATIC_SITE_PATHS = [
  "/",
  "/astrology/birth-chart",
  "/astrology/navamsha-chart",
  "/astrology/moon-sign-calculator",
  "/astrology/sun-sign-calculator",
  "/astrology/ascendant-calculator",
  "/astrology/western-natal-chart",
  "/astrology/synastry",
  "/astrology/dasha",
  "/astrology/horoscope",
  "/astrology/retrogrades-today",
  "/astrology/moon-phase",
  "/astrology/compatibility",
  CALENDAR_2027_PATH,
  "/astrology/transit-calendar",
  "/love-calculator",
  "/panchang",
  "/panchang/cities",
  "/panchang/rahu-kaal",
  "/panchang/abhijit-muhurta",
  "/panchang/choghadiya",
  "/panchang/choghadiya/cities",
  "/numerology",
  "/numerology/life-path-calculator",
  "/numerology/chaldean",
  "/tools/degrees-to-nakshatra",
  "/tools/planetary-positions",
  "/tools/moon-nakshatra",
  "/tools/sidereal-sun-moon",
  "/tools/vimshottari-dasha",
  "/learn",
  "/learn/nakshatra",
  "/festivals",
  "/blog",
  "/about",
  "/author/aanukul-mishra",
  "/contact",
  "/editorial-policy",
  "/methodology",
  "/disclaimer",
  "/privacy-policy",
  "/terms-of-service",
  "/data-usage",
  "/embed",
  "/widgets",
] as const;

/** Skip App Router dynamic folders like `[slug]` so they never become literal URLs. */
function guidePathsFromAppDir(): string[] {
  const dir = path.join(process.cwd(), "src", "app", "guides");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        isConcreteAppRouteSegment(entry.name) &&
        fs.existsSync(path.join(dir, entry.name, "page.tsx")),
    )
    .map((entry) => `/guides/${entry.name}`);
}

/** Union of catalog slugs and each page.tsx under src/app/guides so a new guide file is listed. */
export function guideSitemapPaths(): string[] {
  const fromCatalog = FESTIVAL_GUIDES_2026.filter(
    (guide) => !isHiddenFromFestivalLists(guide.slug),
  ).map((guide) => `/guides/${guide.slug}`);
  const fromFs = guidePathsFromAppDir().filter((path) => {
    const slug = path.replace(/^\/guides\//, "");
    return !isHiddenFromFestivalLists(slug);
  });
  return Array.from(new Set([...fromCatalog, ...fromFs]));
}

/** Blog article paths for the sitemap (avoids importing server-only posts module). */
function blogSitemapPaths(): string[] {
  const dir = path.join(process.cwd(), "content", "blog");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".mdx") || name.endsWith(".md"))
    .flatMap((file) => {
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      const { data } = matter(raw);
      const slug = String(data.slug ?? "").trim();
      if (!slug || isPlaceholderBlogPost(slug)) return [];
      return [`/blog/${slug}`];
    });
}

export function collectionSitemapPaths(): string[] {
  // yesterday/tomorrow resolve to the daily URL via horoscopePath(); listing
  // them here would emit the same <loc> three times for each indexable sign.
  const horoscopePages = TROPICAL_SIGN_SLUGS.flatMap((sign) => [
    horoscopePath(sign),
    ...HOROSCOPE_PERIODS.filter((section) => section === "weekly" || section === "monthly").map(
      (section) => horoscopePath(sign, section),
    ),
  ]);
  const signProfiles = TROPICAL_SIGN_SLUGS.map((sign) => `/astrology/signs/${sign}`);
  return [
    ...horoscopePages,
    ...signProfiles,
    ...compatibilityPairs()
      .filter((pair) => hasCompatibilityCopy(pair.param) && shouldIndex(`/astrology/compatibility/${pair.param}`))
      .map((pair) => `/astrology/compatibility/${pair.param}`),
    ...blogSitemapPaths(),
    ...LEARN_ARTICLES.map((article) => `/learn/${article.slug}`),
    ...NAKSHATRA_PAGES.map((item) => nakshatraPagePath(item.key)),
    ...guideSitemapPaths(),
    ...almanacSitemapPaths(),
  ];
}

export function allSitemapPaths(): string[] {
  let collection: string[] = [];
  try {
    collection = collectionSitemapPaths();
  } catch (error) {
    console.error("[sitemap] collectionSitemapPaths failed:", error);
  }
  const eligible = [...STATIC_SITE_PATHS, ...collection].filter((pagePath) => {
    try {
      if (pagePath === CALENDAR_2027_PATH) {
        return skyEventsFileExists() && skyEventsForYear(2027).length > 0;
      }
      // Indexable alone is not enough: cross-canonical URLs (e.g. almanac
      // yesterday/tomorrow → today) stay crawlable but out of the sitemap.
      return shouldIndex(pagePath) && isSelfCanonicalPath(pagePath);
    } catch (error) {
      console.error(`[sitemap] eligibility failed for ${pagePath}:`, error);
      return false;
    }
  });
  return Array.from(new Set(eligible));
}
