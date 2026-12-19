// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Prebuild JSON window for city almanac pages.
 *
 * City pages key files by city-local civil date. A UTC-midnight window misses
 * yesterday for US Central/Pacific cities when the daily build runs before
 * those zones roll over (e.g. 05:34 UTC). Include the previous UTC day so
 * every listed timezone's local today is present.
 */

export function utcIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function almanacWindowDates(now: Date = new Date(), windowDays = 7): string[] {
  const start = new Date(now);
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - 1);
  const length = Math.max(0, windowDays) + 2;
  return Array.from({ length }, (_, i) => {
    const day = new Date(start);
    day.setUTCDate(day.getUTCDate() + i);
    return utcIsoDate(day);
  });
}
