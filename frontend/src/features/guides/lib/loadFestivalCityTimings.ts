// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { getAlmanacCity } from "@/shared/config/cities";

import {
  civilDateForCity,
  cityDateOverride,
  type FestivalGuide,
} from "@/features/guides/content/festivals2026";
import { shiftIsoDate } from "@/features/panchang/lib/civilTime";
import { loadCityPanchang } from "@/features/panchang/lib/fetchCityAlmanac";

export type FestivalCityTiming = {
  slug: string;
  name: string;
  country: string;
  /** Civil date used for this city's rise/set row (may differ from the guide headline). */
  civilDate: string;
  sunrise: string;
  sunset: string;
  moonrise: string;
  nextSunrise?: string;
  /** When this city's observance date differs from the page headline date. */
  observedDateNote?: string;
  notingTithiEndsBeforeMoonrise?: boolean;
};

export async function loadFestivalCityTimings(
  guide: FestivalGuide,
): Promise<FestivalCityTiming[]> {
  const rows = await Promise.all(guide.citySlugs.map((slug) => loadOneCity(guide, slug)));
  return rows.filter((row): row is FestivalCityTiming => row != null);
}

async function loadOneCity(
  guide: FestivalGuide,
  slug: string,
): Promise<FestivalCityTiming | null> {
  const city = getAlmanacCity(slug);
  if (!city) return null;

  const override = cityDateOverride(guide, slug);
  const civilDate = civilDateForCity(guide, slug);
  const day = await loadCityPanchang(city, civilDate);
  if (!day) {
    // Never paste Delhi (or any headline-city) clocks onto another city.
    if (slug !== "delhi" && city.country !== guide.country) return null;
    if (city.name !== guide.city) return null;
    return {
      slug,
      name: city.name,
      country: city.country,
      civilDate,
      sunrise: guide.sunrise,
      sunset: guide.sunset,
      moonrise: guide.moonrise,
      nextSunrise: guide.nextSunrise,
      observedDateNote:
        civilDate !== guide.date ? `Observed ${civilDate} in ${city.name}` : undefined,
      notingTithiEndsBeforeMoonrise: override?.noting_tithi_ends_before_moonrise,
    };
  }

  let nextSunrise: string | undefined;
  if (guide.nextSunrise) {
    const next = await loadCityPanchang(city, shiftIsoDate(civilDate, 1));
    nextSunrise = next?.sunrise;
  }

  return {
    slug,
    name: city.name,
    country: city.country,
    civilDate,
    sunrise: day.sunrise,
    sunset: day.sunset,
    moonrise: day.moonrise,
    nextSunrise,
    observedDateNote:
      civilDate !== guide.date ? `Observed ${civilDate} in ${city.name}` : undefined,
    notingTithiEndsBeforeMoonrise: override?.noting_tithi_ends_before_moonrise,
  };
}
