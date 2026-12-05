// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { ALMANAC_CITIES } from "@/shared/config/cities";

export type TimezoneOption = {
  timezone: string;
  label: string;
  latitude: number;
  longitude: number;
  city: string;
  country: string;
};

/**
 * One representative place per IANA zone from the almanac city list.
 * Place is only used so the API can resolve the civil clock; geocentric
 * longitudes do not depend on coordinates.
 */
export function planetaryTimezoneOptions(): TimezoneOption[] {
  const byZone = new Map<string, TimezoneOption>();
  for (const city of ALMANAC_CITIES) {
    if (byZone.has(city.timezone)) continue;
    byZone.set(city.timezone, {
      timezone: city.timezone,
      label: `${city.timezone} (${city.name})`,
      latitude: city.latitude,
      longitude: city.longitude,
      city: city.name,
      country: city.country,
    });
  }
  return Array.from(byZone.values()).sort((a, b) => a.timezone.localeCompare(b.timezone));
}

export const DEFAULT_PLANETARY_TIMEZONE = "Asia/Kolkata";
