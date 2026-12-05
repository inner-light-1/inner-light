// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { getAlmanacCity } from "@/shared/config/cities";
import { getMoonVisibility } from "@/shared/api/server";
import type { MoonVisibilityResult } from "@/shared/api/types";
import { ALMANAC_FETCH_TIMEOUT_MS, type ApiFetchInit } from "@/shared/api/request";

import type { MoonSightingGuide } from "@/features/guides/content/moonSighting";

export type CityMoonVisibility = {
  slug: string;
  name: string;
  country: string;
  date: string;
  sunset: string;
  elongationDegrees: number;
  moonAltitudeDegrees: number;
};

export async function loadMoonSightingRows(
  guide: MoonSightingGuide,
): Promise<CityMoonVisibility[]> {
  try {
    const rows = await Promise.all(
      guide.watchDates.flatMap((watchDate) =>
        guide.citySlugs.map((slug) => loadOneCity(slug, watchDate)),
      ),
    );
    return rows.filter((row): row is CityMoonVisibility => row != null);
  } catch {
    return [];
  }
}

async function loadOneCity(slug: string, date: string): Promise<CityMoonVisibility | null> {
  const city = getAlmanacCity(slug);
  if (!city) return null;
  const day = await loadCityMoonVisibility(city.latitude, city.longitude, date);
  if (!day) return null;
  return {
    slug,
    name: city.name,
    country: city.country,
    date: day.date,
    sunset: day.sunset,
    elongationDegrees: day.elongation_degrees,
    moonAltitudeDegrees: day.moon_altitude_degrees,
  };
}

async function loadCityMoonVisibility(
  latitude: number,
  longitude: number,
  date: string,
): Promise<MoonVisibilityResult | null> {
  const attempt = async (): Promise<MoonVisibilityResult | null> => {
    try {
      const init: ApiFetchInit = { signal: AbortSignal.timeout(ALMANAC_FETCH_TIMEOUT_MS) };
      return await getMoonVisibility({ latitude, longitude, date }, init);
    } catch {
      return null;
    }
  };
  const first = await attempt();
  if (first) return first;
  return attempt();
}
