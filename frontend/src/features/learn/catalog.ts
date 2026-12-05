// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { NUMEROLOGY_ARTICLES } from "@/features/learn/articles/numerology";
import { PANCHANG_ARTICLES } from "@/features/learn/articles/panchang";
import { VEDIC_ARTICLES } from "@/features/learn/articles/vedic";
import { WESTERN_ARTICLES } from "@/features/learn/articles/western";
import { withLearnMarkdown } from "@/features/learn/learnMarkdown";
import type { LearnArticle, LearnGroup } from "@/features/learn/types";

/** Base catalog (related links, group, kicker). Markdown overlays apply via getLearnArticle. */
export const LEARN_ARTICLES: LearnArticle[] = [
  ...VEDIC_ARTICLES,
  ...PANCHANG_ARTICLES,
  ...WESTERN_ARTICLES,
  ...NUMEROLOGY_ARTICLES,
];

export const LEARN_GROUPS: { id: LearnGroup; title: string; intro: string }[] = [
  {
    id: "vedic",
    title: "Vedic astrology",
    intro: "Kundli, Lagna, Nakshatra, houses, Grahas, dasha, and the sidereal frame.",
  },
  {
    id: "panchang",
    title: "Panchang and muhurta",
    intro: "The five limbs of the day, Rahu Kala, and Choghadiya.",
  },
  {
    id: "western",
    title: "Western astrology",
    intro: "Natal charts, aspects, synastry, and transits.",
  },
  {
    id: "numerology",
    title: "Numerology",
    intro: "Life Path, name numbers, personal cycles, and the Lo Shu grid.",
  },
];

const BY_SLUG = new Map(LEARN_ARTICLES.map((article) => [article.slug, article]));

/** Resolved article with content/learn/*.md title, description, body, and FAQs when present. */
export function getLearnArticle(slug: string): LearnArticle | undefined {
  const base = BY_SLUG.get(slug);
  if (!base) return undefined;
  return withLearnMarkdown(base);
}

export function learnArticlesInGroup(group: LearnGroup): LearnArticle[] {
  return LEARN_ARTICLES.filter((article) => article.group === group).map(withLearnMarkdown);
}

export function allLearnArticles(): LearnArticle[] {
  return LEARN_ARTICLES.map(withLearnMarkdown);
}
