/**
 * Indexability guardrails (prebuild / CI).
 *
 * Hard-fail (exit 1):
 * - known noindex samples that shouldIndex would allow
 * - missing title / description on catalogued indexable URLs
 * - duplicate title or description among real content URLs
 * - sitemap policy: every catalogued path must shouldIndex
 * - every URL in allSitemapPaths must shouldIndex and be self-canonical
 *
 * Soft-fail (printed, exit 0 unless --strict):
 * - word-count floors (blog/learn 800, nakshatra 600, compatibility 200, panchang city depth 350, sign guide 1200)
 *
 * Usage:
 *   npx tsx scripts/check-indexable.ts
 *   npx tsx scripts/check-indexable.ts --strict
 */

import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";

import { hasCompatibilityCopy } from "@/features/daily/copy";
import { compatibilityPairs } from "@/features/daily/pairs";
import { getPairReading, pairProseText } from "@/features/daily/pairsData";
import { TROPICAL_SIGN_SLUGS } from "@/features/daily/signSlugs";
import { getSignGuide, signGuideProseWordCount } from "@/features/horoscope/signGuideContent";
import { allLearnArticles } from "@/features/learn/catalog";
import { learnMarkdownProseText, getLearnMarkdown } from "@/features/learn/learnMarkdown";
import { NAKSHATRA_CLASSICAL_COPY } from "@/features/learn/nakshatra/copy";
import { NAKSHATRA_PAGES, nakshatraPagePath } from "@/features/learn/nakshatra/structure";
import {
  WORD_COUNT_FLOORS,
  shouldIndex,
  INDEXABLE_CITIES,
} from "@/lib/seo/indexPolicy";
import { normalizeCanonicalPath, resolveCanonicalPath } from "@/lib/seo/pageMetadata";
import { allSitemapPaths } from "@/lib/seo/sitePaths";
import { cityDepthProseForIndex } from "@/features/panchang/lib/cityDepth";
import { cityPageCopy } from "@/shared/config/cityPageCopy";
import { getAlmanacCity } from "@/shared/config/cities";
import { todayUtcDate } from "@/features/sky/lib/today";
import { nakshatraLabel } from "@/features/learn/nakshatra/structure";

type CatalogEntry = {
  path: string;
  title: string;
  description: string;
  words: number;
  floorKey?: keyof typeof WORD_COUNT_FLOORS;
};

const STRICT = process.argv.includes("--strict");
const BLOG_DIR = path.join(process.cwd(), "content", "blog");

const STATIC_PATHS = [
  "/",
  "/astrology/birth-chart",
  "/astrology/western-natal-chart",
  "/astrology/horoscope",
  "/astrology/compatibility",
  "/panchang",
  "/learn",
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
] as const;

function wordCount(text: string): number {
  return text
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean).length;
}

function uniqueWords(text: string): number {
  const set = new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s'-]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 1),
  );
  return set.size;
}

function loadBlogEntries(): CatalogEntry[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((name) => name.endsWith(".mdx") || name.endsWith(".md"))
    .flatMap((file) => {
      const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
      const { data, content } = matter(raw);
      const slug = String(data.slug ?? "").trim();
      if (!slug || slug === "example") return [];
      const title = String(data.title ?? "").trim();
      const description = String(data.description ?? "").trim();
      const answer = String(data.answer ?? "").trim();
      return [
        {
          path: `/blog/${slug}`,
          title,
          description,
          words: wordCount(`${answer}\n${content}`),
          floorKey: "blog" as const,
        },
      ];
    });
}

function catalogEntries(): CatalogEntry[] {
  const today = todayUtcDate();
  const entries: CatalogEntry[] = [
    ...STATIC_PATHS.filter(shouldIndex).map((p) => ({
      path: p,
      title: p === "/" ? "Inner Light home" : `Page ${p}`,
      description: `Static page ${p}`,
      words: 200,
    })),
    ...TROPICAL_SIGN_SLUGS.flatMap((sign) => [
      {
        path: `/astrology/horoscope/${sign}`,
        title: `${sign} horoscope today`,
        description: `Daily ${sign} reading`,
        words: 200,
      },
      {
        path: `/astrology/horoscope/${sign}/weekly`,
        title: `${sign} weekly horoscope`,
        description: `Weekly ${sign} reading`,
        words: 200,
      },
      {
        path: `/astrology/horoscope/${sign}/monthly`,
        title: `${sign} monthly horoscope`,
        description: `Monthly ${sign} reading`,
        words: 200,
      },
      (() => {
        const guide = getSignGuide(sign);
        return {
          path: `/astrology/signs/${sign}`,
          title: guide.title,
          description: guide.description,
          words: signGuideProseWordCount(guide),
          floorKey: "signGuide" as const,
        };
      })(),
    ]),
    ...compatibilityPairs()
      .filter((pair) => hasCompatibilityCopy(pair.param))
      .map((pair) => {
        const reading = getPairReading(pair.param);
        const words = reading ? wordCount(pairProseText(reading)) : 0;
        return {
          path: `/astrology/compatibility/${pair.param}`,
          title: `${pair.param} compatibility`,
          description: `Compatibility overview for ${pair.param}`,
          words,
          floorKey: "compatibility" as const,
        };
      }),
    ...allLearnArticles().map((article) => {
      const md = getLearnMarkdown(article.slug);
      const words = md
        ? wordCount(learnMarkdownProseText(md))
        : wordCount(
            [
              article.description,
              ...article.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
              ...article.faqs.flatMap((f) => [f.question, f.answer]),
            ].join("\n"),
          );
      return {
        path: `/learn/${article.slug}`,
        title: article.title,
        description: article.description,
        words,
        floorKey: "learn" as const,
      };
    }),
    ...NAKSHATRA_PAGES.map((item) => {
      const copy = NAKSHATRA_CLASSICAL_COPY[item.key];
      const label = nakshatraLabel(item.key);
      const title = typeof label === "string" ? label : label.english;
      return {
        path: nakshatraPagePath(item.key),
        title,
        description: `${title} Nakshatra guide`,
        words: wordCount(copy?.body ?? ""),
        floorKey: "nakshatra" as const,
      };
    }),
    ...INDEXABLE_CITIES.flatMap((slug) => {
      const city = getAlmanacCity(slug);
      if (!city) return [];
      const copy = cityPageCopy("Panchang", city, today);
      const depthWords = wordCount(cityDepthProseForIndex(slug));
      return [
        {
          path: `/panchang/${slug}`,
          title: `Panchang ${city.name}`,
          description: copy.blurb.slice(0, 160),
          words: depthWords,
          floorKey: "panchangCity" as const,
        },
        {
          path: `/panchang/choghadiya/${slug}`,
          title: `Choghadiya ${city.name}`,
          description: `Choghadiya windows for ${city.name}`,
          words: depthWords,
          floorKey: "panchangCity" as const,
        },
      ];
    }),
    ...loadBlogEntries(),
  ];

  return entries.filter((entry) => shouldIndex(entry.path));
}

function hardFailSitemapConsistency(entries: CatalogEntry[]): string[] {
  const failures: string[] = [];
  const published = allSitemapPaths();
  const sitemapPaths = new Set(published);

  for (const entry of entries) {
    if (!shouldIndex(entry.path)) {
      failures.push(`sitemap↔policy: ${entry.path} is catalogued but shouldIndex=false`);
    }
  }

  for (const pagePath of published) {
    if (!shouldIndex(pagePath)) {
      failures.push(`sitemap↔noindex: ${pagePath} is sitemap-listed but shouldIndex=false`);
    }
    const normalized = normalizeCanonicalPath(pagePath);
    const canonical = resolveCanonicalPath(pagePath).path;
    if (canonical !== normalized) {
      failures.push(`sitemap↔canonical: ${pagePath} canonicalizes to ${canonical}`);
    }
  }

  // Yesterday/tomorrow city pages: noindex,follow, canonical → today, not in sitemap.
  const dayVariantSamples = [
    "/panchang/delhi/yesterday",
    "/panchang/delhi/tomorrow",
    "/panchang/choghadiya/varanasi/yesterday",
    "/panchang/nottingham/tomorrow",
  ];
  for (const sample of dayVariantSamples) {
    if (shouldIndex(sample)) {
      failures.push(`policy: expected noindex day variant for ${sample}`);
    }
    if (sitemapPaths.has(sample)) {
      failures.push(`sitemap↔canonical: ${sample} must not be sitemap-listed`);
    }
  }

  // Recovery core cities stay indexable and sitemap-listed.
  const indexableCitySamples = [
    "/panchang/delhi",
    "/panchang/choghadiya/sharjah",
    "/panchang/choghadiya/hamilton",
    "/panchang/choghadiya/los-angeles",
    "/panchang/hamilton",
    "/panchang/mumbai",
  ];
  for (const sample of indexableCitySamples) {
    if (!shouldIndex(sample)) {
      failures.push(`policy: expected indexable city page for ${sample}`);
    }
    if (!sitemapPaths.has(sample)) {
      failures.push(`sitemap↔index: ${sample} must be sitemap-listed`);
    }
  }

  // Outside the recovery core, depth cities stay noindex.
  for (const sample of ["/panchang/irvine", "/panchang/muscat", "/panchang/choghadiya/edinburgh"]) {
    if (shouldIndex(sample)) {
      failures.push(`policy: expected noindex outside recovery core for ${sample}`);
    }
    if (sitemapPaths.has(sample)) {
      failures.push(`sitemap↔noindex: ${sample} must not be sitemap-listed`);
    }
  }

  const noindexSamples = [
    "/astrology/horoscope/aries/yesterday",
    "/astrology/horoscope/aries/tomorrow",
    "/astrology/horoscope/aries/personality",
    "/astrology/compatibility/zzz-zzz",
    "/guides/eid-al-fitr-2027",
    "/panchang/muscat/yesterday",
    "/panchang/choghadiya/muscat/yesterday",
    "/panchang/orlando/tomorrow",
    "/panchang/not-a-real-city",
    "/blog/example",
    "/widgets/horoscope",
    "/widgets/sky-status",
  ];
  for (const sample of noindexSamples) {
    if (shouldIndex(sample)) {
      failures.push(`policy: expected noindex for ${sample}`);
    }
    if (sitemapPaths.has(sample)) {
      failures.push(`sitemap↔noindex: ${sample} must not be sitemap-listed`);
    }
  }

  return failures;
}

function hardFailMetadata(entries: CatalogEntry[]): string[] {
  const failures: string[] = [];
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();

  for (const entry of entries) {
    if (!entry.title.trim()) failures.push(`${entry.path}: missing title`);
    if (!entry.description.trim()) failures.push(`${entry.path}: missing description`);
    if (!entry.path.startsWith("/")) failures.push(`${entry.path}: canonical path invalid`);

    const isSynthetic =
      entry.description.startsWith("Static page ") ||
      entry.description.startsWith("Daily ") ||
      entry.description.startsWith("Weekly ") ||
      entry.description.startsWith("Monthly ") ||
      entry.description.startsWith("Compatibility overview for ") ||
      entry.description.endsWith(" Nakshatra guide") ||
      entry.description.includes("personality friendship lifestyle");

    if (isSynthetic) continue;

    const titleKey = entry.title.trim().toLowerCase();
    const descKey = entry.description.trim().toLowerCase();
    if (titles.has(titleKey) && titles.get(titleKey) !== entry.path) {
      failures.push(`${entry.path}: duplicate title "${entry.title}" (also ${titles.get(titleKey)})`);
    } else {
      titles.set(titleKey, entry.path);
    }
    if (descriptions.has(descKey) && descriptions.get(descKey) !== entry.path) {
      failures.push(`${entry.path}: duplicate description (also ${descriptions.get(descKey)})`);
    } else {
      descriptions.set(descKey, entry.path);
    }
  }

  return failures;
}

function softFailWordCounts(entries: CatalogEntry[]): string[] {
  const failures: string[] = [];
  for (const entry of entries) {
    if (!entry.floorKey) continue;
    const floor = WORD_COUNT_FLOORS[entry.floorKey];
    if (entry.words < floor) {
      failures.push(
        `${entry.path}: ${entry.floorKey} word count ${entry.words} < floor ${floor} (TODO prose)`,
      );
    }
  }
  return failures;
}

function main(): void {
  const entries = catalogEntries();
  const hard = [...hardFailSitemapConsistency(entries), ...hardFailMetadata(entries)];
  const soft = softFailWordCounts(entries);

  if (hard.length) {
    console.error("check-indexable HARD failures:");
    for (const row of hard) console.error(`  - ${row}`);
  } else {
    console.log(`check-indexable: ${entries.length} catalogued indexable paths — metadata/sitemap OK`);
  }

  if (soft.length) {
    console.warn(
      `\ncheck-indexable SOFT word-count failures (${soft.length}) — exit 0 until prose TODOs filled; use --strict to fail:`,
    );
    for (const row of soft.slice(0, 50)) console.warn(`  - ${row}`);
    if (soft.length > 50) console.warn(`  … and ${soft.length - 50} more`);
  } else {
    console.log("check-indexable: word-count floors satisfied");
  }

  if (hard.length || (STRICT && soft.length)) {
    process.exit(1);
  }
}

main();
