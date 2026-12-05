// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { TROPICAL_SIGN_SLUGS, type TropicalSignSlug } from "@/features/daily/signSlugs";
import { buildDailyReading } from "@/features/horoscope/reading";
import { shortLineForSignal } from "@/features/horoscope/shortProse";
import type { HoroscopeCategory, HoroscopeSignal } from "@/features/horoscope/types";
import type { PlanetaryPositions } from "@/shared/api/types";
import { formatSkyDate } from "@/features/sky/lib/today";

export type SocialFeedLongForm = {
  general: string;
  love: string;
  career: string;
  money: string;
  health: string;
};

/** One punchline per category, or null where no short-form line was available. */
export type SocialFeedShortForm = {
  general: string | null;
  love: string | null;
  career: string | null;
  money: string | null;
  health: string | null;
};

export type SocialFeedSign = {
  longForm: SocialFeedLongForm;
  shortForm: SocialFeedShortForm;
  lucky: { color: string; number: number } | null;
};

export type SocialFeedResponse = {
  date: string;
  signs: Record<TropicalSignSlug, SocialFeedSign>;
};

const CATEGORIES: readonly HoroscopeCategory[] = ["general", "love", "career", "money", "health"];

/** Short lines for the same winning signals the long-form paragraphs were built from. */
function shortFormFrom(
  slug: TropicalSignSlug,
  date: string,
  signals: Partial<Record<HoroscopeCategory, HoroscopeSignal>>,
): SocialFeedShortForm {
  const short: SocialFeedShortForm = {
    general: null,
    love: null,
    career: null,
    money: null,
    health: null,
  };
  for (const category of CATEGORIES) {
    const signal = signals[category];
    if (!signal) continue;
    short[category] = shortLineForSignal(signal, `${slug}|${date}|${category}`);
  }
  return short;
}

/**
 * Builds the social-feed payload by calling `buildDailyReading` directly.
 * Does not go through page ISR or `loadHoroscopeReading` / `unstable_cache`.
 */
export function buildSocialFeed(
  date: string,
  positions: PlanetaryPositions,
  previous: PlanetaryPositions | null = null,
): SocialFeedResponse {
  const label = formatSkyDate(date);
  const signs = {} as Record<TropicalSignSlug, SocialFeedSign>;
  for (const slug of TROPICAL_SIGN_SLUGS) {
    const reading = buildDailyReading(slug, date, "today", label, positions, previous);
    signs[slug] = {
      longForm: {
        general: reading.general,
        love: reading.love,
        career: reading.career,
        money: reading.money,
        health: reading.health,
      },
      shortForm: shortFormFrom(slug, date, reading.signals),
      lucky: reading.lucky,
    };
  }
  return { date, signs };
}
