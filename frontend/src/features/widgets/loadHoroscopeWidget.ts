// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import "server-only";

import { loadDailyPositions, loadPositionsForDate } from "@/features/daily/loadDaily";
import { TROPICAL_SIGN_SLUGS, type TropicalSignSlug } from "@/features/daily/signSlugs";
import { shiftUtcDate } from "@/features/horoscope/dates";
import { buildSocialFeed, type SocialFeedShortForm } from "@/features/horoscope/socialFeed";
import { todayUtcDate } from "@/features/sky/lib/today";

export type HoroscopeWidgetReading = SocialFeedShortForm;

export type HoroscopeWidgetReadings = Record<TropicalSignSlug, HoroscopeWidgetReading>;

export type HoroscopeWidgetData =
  | { status: "success"; date: string; readings: HoroscopeWidgetReadings }
  | { status: "error"; date: string; message: string };

/**
 * Today's shortForm (general + love/career/money/health) per sign,
 * same assembly path as the social feed / short punchlines.
 */
export async function loadHoroscopeWidgetData(): Promise<HoroscopeWidgetData> {
  const today = todayUtcDate();
  const [sky, prior] = await Promise.all([
    loadDailyPositions(),
    loadPositionsForDate(shiftUtcDate(today, -1)),
  ]);
  if (sky.status !== "success") {
    return { status: "error", date: sky.date, message: sky.message };
  }
  const feed = buildSocialFeed(
    sky.date,
    sky.positions,
    prior.status === "success" ? prior.positions : null,
  );
  const readings = {} as HoroscopeWidgetReadings;
  for (const slug of TROPICAL_SIGN_SLUGS) {
    readings[slug] = feed.signs[slug].shortForm;
  }
  return { status: "success", date: feed.date, readings };
}
