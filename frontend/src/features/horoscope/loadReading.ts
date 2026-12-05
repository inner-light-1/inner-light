// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import "server-only";

import type { TropicalSignSlug } from "@/features/daily/signSlugs";
import {
  dateForPeriod,
  shiftUtcDate,
  utcMonthKey,
  utcMonthLabel,
  utcWeekDates,
  utcWeekLabel,
  type HoroscopePeriod,
} from "@/features/horoscope/dates";
import { composeReading, type ComposeHorizonDay } from "@/lib/horoscope/compose";
import {
  composeMonthlyReading,
  composeWeeklyReading,
  type ComposedMonthly,
  type ComposedWeekly,
} from "@/lib/horoscope/composePeriod";
import { loadComposeSky } from "@/lib/horoscope/loadSky";
import {
  HOROSCOPE_SIGN_SLUGS,
  type ComposedReading,
  type HoroscopeSignSlug,
} from "@/lib/horoscope/types";
import { loadSkyEvents } from "@/features/sky/lib/skyEvents";
import { todayUtcDate } from "@/features/sky/lib/today";
import { throwGenerationFailure } from "@/shared/api/generationFailure";

export type LoadedReading =
  | { status: "success"; mode: "daily"; reading: ComposedReading }
  | { status: "success"; mode: "weekly"; reading: ComposedWeekly }
  | { status: "success"; mode: "monthly"; reading: ComposedMonthly };

/** Per-process memo: all 12 signs share one compose per UTC date during a static build. */
const dailyAllSignsMemo = new Map<string, Promise<Record<HoroscopeSignSlug, ComposedReading>>>();

async function loadHorizon(date: string): Promise<ComposeHorizonDay[]> {
  const dates = [1, 2, 3].map((offset) => shiftUtcDate(date, offset));
  const skies = await Promise.all(dates.map((day) => loadComposeSky(day)));
  const horizon: ComposeHorizonDay[] = [];
  for (let index = 0; index < dates.length; index += 1) {
    const sky = skies[index];
    if (!sky) continue;
    horizon.push({
      date: dates[index],
      moonSign: sky.moonSign,
      moonSignChange: sky.moonSignChange,
    });
  }
  return horizon;
}

/** Compose all 12 daily readings once per UTC date; callers pick one sign. */
async function loadAllDailyForDate(
  date: string,
): Promise<Record<HoroscopeSignSlug, ComposedReading>> {
  const hit = dailyAllSignsMemo.get(date);
  if (hit) return hit;
  const promise = (async () => {
    const sky = await loadComposeSky(date);
    if (!sky) {
      throwGenerationFailure(`Sky unavailable for ${date}`);
    }
    const horizon = await loadHorizon(date);
    const out = {} as Record<HoroscopeSignSlug, ComposedReading>;
    for (const sign of HOROSCOPE_SIGN_SLUGS) {
      out[sign] = composeReading(sign, date, sky, horizon);
    }
    return out;
  })();
  dailyAllSignsMemo.set(date, promise);
  promise.catch(() => {
    if (dailyAllSignsMemo.get(date) === promise) dailyAllSignsMemo.delete(date);
  });
  return promise;
}

async function loadDaily(slug: TropicalSignSlug, date: string): Promise<LoadedReading> {
  const all = await loadAllDailyForDate(date);
  return { status: "success", mode: "daily", reading: all[slug as HoroscopeSignSlug] };
}

async function loadWeekly(slug: TropicalSignSlug, today: string): Promise<LoadedReading> {
  const days = utcWeekDates(today);
  const skies = await Promise.all(days.map((date) => loadComposeSky(date)));
  if (skies.some((sky) => sky == null)) {
    throwGenerationFailure("This week sky could not be loaded.");
  }
  const label = utcWeekLabel(today);
  const daily = days.map((date, index) =>
    composeReading(slug as HoroscopeSignSlug, date, skies[index]!, []),
  );
  const reading = composeWeeklyReading(slug as HoroscopeSignSlug, days, label, daily);
  return { status: "success", mode: "weekly", reading };
}

async function loadMonthly(slug: TropicalSignSlug, today: string): Promise<LoadedReading> {
  const monthKey = utcMonthKey(today);
  const monthStart = `${monthKey}-01`;
  const sky = await loadComposeSky(monthStart);
  if (!sky) {
    throwGenerationFailure("This month sky could not be loaded.");
  }
  const label = utcMonthLabel(today);
  const events = loadSkyEvents().events;
  const reading = composeMonthlyReading(
    slug as HoroscopeSignSlug,
    monthKey,
    label,
    sky.sunSign,
    events,
  );
  return { status: "success", mode: "monthly", reading };
}

export async function loadHoroscopeReading(
  slug: TropicalSignSlug,
  period: HoroscopePeriod,
): Promise<LoadedReading> {
  const today = todayUtcDate();
  if (period === "weekly") return loadWeekly(slug, today);
  if (period === "monthly") return loadMonthly(slug, today);
  return loadDaily(slug, dateForPeriod(period, today));
}

export async function loadComposedDaily(
  slug: TropicalSignSlug,
  period: "yesterday" | "today" | "tomorrow",
): Promise<ComposedReading | null> {
  try {
    const date = dateForPeriod(period);
    const all = await loadAllDailyForDate(date);
    return all[slug as HoroscopeSignSlug];
  } catch {
    // Metadata-only path: never block the shell title when sky is down.
    return null;
  }
}
