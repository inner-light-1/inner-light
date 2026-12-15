// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Plain-text assembly of city-specific numbers for uniqueness checks.
 * Keep this module free of `server-only` and React so prebuild scripts can import it.
 */

import type { ChoghadiyaPeriod, PanchangResult } from "@/shared/api/types";
import type { AlmanacCity } from "@/shared/config/cities";

import { cityDstNote } from "@/features/panchang/lib/cityDstNote";
import type { CityDepthTables } from "@/features/panchang/lib/cityDepthTables";
import type { CityYearAlmanacStats } from "@/features/panchang/lib/cityYearAlmanacStats";

export function cityRenderedUniqueText(input: {
  city: AlmanacCity;
  date: string;
  panchang?: PanchangResult | null;
  periods?: ChoghadiyaPeriod[] | null;
  stats?: CityYearAlmanacStats | null;
  tables?: CityDepthTables | null;
  faqText?: string;
  nearbyText?: string;
  depthProse?: string;
}): string {
  const { city, date, panchang, periods, stats, tables } = input;
  const parts: string[] = [
    city.name,
    city.country,
    city.timezone,
    city.slug,
    String(city.latitude.toFixed(4)),
    String(city.longitude.toFixed(4)),
    date,
    cityDstNote(city, date),
  ];
  if (panchang) {
    parts.push(
      panchang.sunrise,
      panchang.sunset,
      panchang.tithi.name,
      panchang.nakshatra.name,
      panchang.yoga.name,
      panchang.rahu_kaal.start,
      panchang.rahu_kaal.end,
      panchang.yamaganda.start,
      panchang.yamaganda.end,
      panchang.gulika.start,
      panchang.gulika.end,
      panchang.abhijit_muhurta.start,
      panchang.abhijit_muhurta.end,
    );
  }
  for (const p of periods ?? panchang?.choghadiya ?? []) {
    parts.push(p.name, p.start, p.end, p.session);
  }
  if (stats) {
    parts.push(
      String(stats.year),
      String(stats.shortestDayMinutes),
      String(stats.longestDayMinutes),
      stats.earliestSunrise,
      stats.latestSunrise,
      String(stats.shortestDayMinutes / 8),
      String(stats.longestDayMinutes / 8),
      String((24 * 60 - stats.shortestDayMinutes) / 8),
      String((24 * 60 - stats.longestDayMinutes) / 8),
    );
  }
  for (const f of (tables?.festivals ?? []).slice(0, 3)) {
    parts.push(f.title, f.date, f.window);
  }
  for (const row of (tables?.forecast30 ?? []).slice(0, 7)) {
    parts.push(row.date, row.sunrise, row.dayChoghadiya, row.rahuKaal);
  }
  if (input.faqText) parts.push(input.faqText);
  if (input.nearbyText) parts.push(input.nearbyText);
  if (input.depthProse) parts.push(input.depthProse.slice(0, 400));
  return parts.filter(Boolean).join(" ");
}
