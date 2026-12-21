// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { getAlmanacCity } from "@/shared/config/cities";

import { civilDateInZone } from "@/features/panchang/lib/civilTime";

export const DEFAULT_ALMANAC_TIMEZONE = "Asia/Kolkata";

/** Resolve the IANA timezone governing "today" for an almanac page. */
export function resolveAlmanacTimezone(
  citySlug?: string,
  explicitTimezone?: string,
): string {
  if (explicitTimezone) return explicitTimezone;
  if (citySlug) {
    return getAlmanacCity(citySlug)?.timezone ?? DEFAULT_ALMANAC_TIMEZONE;
  }
  return DEFAULT_ALMANAC_TIMEZONE;
}

/** Current local civil ISO date (YYYY-MM-DD) for the given IANA timezone. */
export function resolveLiveAlmanacToday(timezone: string, now: Date = new Date()): string {
  return civilDateInZone(timezone, now);
}

/**
 * True when an undated static almanac page should automatically roll forward
 * from its build-time date to the city's current local civil date.
 */
export function shouldRolloverToLiveToday(params: {
  buildToday: string;
  liveToday: string;
  urlDateParam: string | null;
}): boolean {
  return params.urlDateParam === null && params.liveToday !== params.buildToday;
}
