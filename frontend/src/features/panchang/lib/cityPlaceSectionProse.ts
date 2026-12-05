// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { AlmanacCity } from "@/shared/config/cities";
import { cityDepthProseForIndex } from "@/features/panchang/lib/cityDepth";

/** Static prose for index/word-floor checks (matches the city place section layout). */
export function cityPlaceSectionProseForIndex(city: AlmanacCity): string {
  return [
    `Panchang in ${city.name}`,
    `Latitude ${city.latitude.toFixed(4)}`,
    `Longitude ${city.longitude.toFixed(4)}`,
    `Time zone ${city.timezone}`,
    "Day length through the year",
    "Sunrise range through the year",
    "Rahu Kaal length through the year",
    `Sunrise, sunset, and the eight daylight segments that define Rahu Kaal and Choghadiya are computed for ${city.name} in ${city.timezone}, so clock times differ from cities on another meridian or latitude even when the calendar date matches.`,
    "Tithi and other limbs are named for local sunrise, so a place with an earlier or later sun can show a different limb than a city hundreds of kilometres away on the same civil morning.",
    "What is Panchang?",
    "Tithi",
    "Rahu Kaal",
    "Choghadiya",
    "Panchang hub",
    "Day-length, sunrise, and Rahu Kaal duration ranges for the calendar year are derived from sampled daily almanac rows for these coordinates.",
    cityDepthProseForIndex(city.slug),
  ]
    .filter(Boolean)
    .join("\n");
}
