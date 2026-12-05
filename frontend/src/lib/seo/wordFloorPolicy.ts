// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Template word-floor checks for shouldIndex.
 * Thin templates are noindexed unless they already have GSC impressions
 * (handled before this runs in shouldIndex).
 */

import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";

import { COMPATIBILITY_COPY } from "@/features/daily/copy";
import { getLearnArticle } from "@/features/learn/catalog";
import { learnMarkdownProseText, getLearnMarkdown } from "@/features/learn/learnMarkdown";
import { NAKSHATRA_CLASSICAL_COPY } from "@/features/learn/nakshatra/copy";
import { getNakshatraBySlug } from "@/features/learn/nakshatra/structure";
import { WORD_COUNT_FLOORS } from "@/lib/seo/wordCountFloors";
import { cityDepthProseForIndex } from "@/features/panchang/lib/cityDepth";
import { getAlmanacCity } from "@/shared/config/cities";
import { getContentRoot } from "@/shared/lib/contentRoot";

export { WORD_COUNT_FLOORS };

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

let blogWordCache: Map<string, number> | null = null;

function blogWordsBySlug(): Map<string, number> {
  if (blogWordCache) return blogWordCache;
  blogWordCache = new Map();
  const dir = path.join(getContentRoot(), "content", "blog");
  if (!fs.existsSync(dir)) return blogWordCache;
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith(".mdx") && !file.endsWith(".md")) continue;
    const raw = fs.readFileSync(path.join(dir, file), "utf8");
    const { data, content } = matter(raw);
    const slug = typeof data.slug === "string" ? data.slug.trim() : "";
    if (!slug) continue;
    const answer = typeof data.answer === "string" ? data.answer : "";
    blogWordCache.set(slug, wordCount(`${answer}\n${content}`));
  }
  return blogWordCache;
}

/**
 * True when this path is a known thin template under its word floor.
 * Day-variant and hub/tool paths are not considered templates here.
 */
export function isThinTemplate(pathName: string): boolean {
  const blog = pathName.match(/^\/blog\/([a-z0-9-]+)$/);
  if (blog) {
    const words = blogWordsBySlug().get(blog[1]);
    if (words == null) return false;
    return words < WORD_COUNT_FLOORS.blog;
  }

  const learn = pathName.match(/^\/learn\/([a-z0-9-]+)$/);
  if (learn && learn[1] !== "nakshatra") {
    const article = getLearnArticle(learn[1]);
    if (!article) return false;
    let md: ReturnType<typeof getLearnMarkdown> = null;
    try {
      md = getLearnMarkdown(learn[1]);
    } catch (error) {
      console.error(`[wordFloor] getLearnMarkdown failed for ${learn[1]}:`, error);
    }
    const words = md
      ? wordCount(learnMarkdownProseText(md))
      : wordCount(
          [
            article.description,
            ...article.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
            ...article.faqs.flatMap((f) => [f.question, f.answer]),
          ].join("\n"),
        );
    return words < WORD_COUNT_FLOORS.learn;
  }

  const nak = pathName.match(/^\/learn\/nakshatra\/([a-z0-9-]+)$/);
  if (nak) {
    const item = getNakshatraBySlug(nak[1]);
    if (!item) return false;
    const words = wordCount(NAKSHATRA_CLASSICAL_COPY[item.key]?.body ?? "");
    return words < WORD_COUNT_FLOORS.nakshatra;
  }

  const pair = pathName.match(/^\/astrology\/compatibility\/([a-z]+-[a-z]+)$/);
  if (pair) {
    const copy = COMPATIBILITY_COPY[pair[1]] ?? "";
    return wordCount(copy) < WORD_COUNT_FLOORS.compatibility;
  }

  // Panchang / choghadiya city today: city-depth prose floor.
  const city =
    pathName.match(/^\/panchang\/([a-z0-9-]+)$/) ||
    pathName.match(/^\/panchang\/choghadiya\/([a-z0-9-]+)$/);
  if (city) {
    const slug = city[1];
    if (
      slug === "cities" ||
      slug === "rahu-kaal" ||
      slug === "abhijit-muhurta" ||
      slug === "choghadiya"
    ) {
      return false;
    }
    if (!getAlmanacCity(slug)) return false;
    return wordCount(cityDepthProseForIndex(slug)) < WORD_COUNT_FLOORS.panchangCity;
  }

  return false;
}
