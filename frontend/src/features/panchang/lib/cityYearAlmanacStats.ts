// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { cache } from "react";

import { isProductionBuild, loadCityPanchang } from "@/features/panchang/lib/fetchCityAlmanac";
import { getAlmanacCity, type AlmanacCity } from "@/shared/config/cities";
import type { CivilTime } from "@/shared/api/types";

export { formatMinutesAsHours } from "@/features/panchang/lib/durationFormat";

export type CityYearAlmanacStats = {
  year: number;
  sampleCount: number;
  shortestDayMinutes: number;
  longestDayMinutes: number;
  earliestSunrise: CivilTime;
  latestSunrise: CivilTime;
  minRahuMinutes: number;
  maxRahuMinutes: number;
};

function civilTimeToMinutes(value: CivilTime): number {
  const [h, m, s] = value.split(":").map(Number);
  return h * 60 + m + (s ?? 0) / 60;
}

function rahuDurationMinutes(start: CivilTime, end: CivilTime): number {
  const a = civilTimeToMinutes(start);
  const b = civilTimeToMinutes(end);
  return b >= a ? b - a : 24 * 60 - a + b;
}

function compareCivilTime(a: CivilTime, b: CivilTime): number {
  return civilTimeToMinutes(a) - civilTimeToMinutes(b);
}

function datesForYear(year: number): string[] {
  return Array.from({ length: 12 }, (_, month) =>
    `${year}-${String(month + 1).padStart(2, "0")}-15`,
  );
}

async function computeCityYearStats(city: AlmanacCity, year: number): Promise<CityYearAlmanacStats | null> {
  const dates = datesForYear(year);
  let shortestDayMinutes = Number.POSITIVE_INFINITY;
  let longestDayMinutes = 0;
  let earliestSunrise: CivilTime | null = null;
  let latestSunrise: CivilTime | null = null;
  let minRahuMinutes = Number.POSITIVE_INFINITY;
  let maxRahuMinutes = 0;
  let sampleCount = 0;

  const rows = await Promise.all(dates.map((date) => loadCityPanchang(city, date, false)));

  for (const row of rows) {
    if (!row) continue;
    sampleCount += 1;
    const dayLen = civilTimeToMinutes(row.sunset) - civilTimeToMinutes(row.sunrise);
    if (dayLen > 0 && dayLen < shortestDayMinutes) shortestDayMinutes = dayLen;
    if (dayLen > longestDayMinutes) longestDayMinutes = dayLen;
    if (!earliestSunrise || compareCivilTime(row.sunrise, earliestSunrise) < 0) {
      earliestSunrise = row.sunrise;
    }
    if (!latestSunrise || compareCivilTime(row.sunrise, latestSunrise) > 0) {
      latestSunrise = row.sunrise;
    }
    const rahu = rahuDurationMinutes(row.rahu_kaal.start, row.rahu_kaal.end);
    if (rahu < minRahuMinutes) minRahuMinutes = rahu;
    if (rahu > maxRahuMinutes) maxRahuMinutes = rahu;
  }

  if (!sampleCount || !earliestSunrise || !latestSunrise) return null;

  return {
    year,
    sampleCount,
    shortestDayMinutes,
    longestDayMinutes,
    earliestSunrise,
    latestSunrise,
    minRahuMinutes,
    maxRahuMinutes,
  };
}

const computeCityYearStatsCached = cache(async (slug: string, year: number) => {
  const city = getAlmanacCity(slug);
  if (!city) return null;
  return computeCityYearStats(city, year);
});

export async function loadCityYearAlmanacStats(
  city: AlmanacCity,
  year: number,
): Promise<CityYearAlmanacStats | null> {
  // 12 extra API calls per city — skip during static build (shell omits the stats section).
  if (isProductionBuild()) return null;
  try {
    return await computeCityYearStatsCached(city.slug, year);
  } catch {
    return null;
  }
}

export function formatCivilTimeShort(value: CivilTime): string {
  const [h, m] = value.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}
