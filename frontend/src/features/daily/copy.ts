// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { extendedProseParts, getPairExtended } from "@/features/daily/extendedPairs";
import type { TropicalSignSlug } from "@/features/daily/signSlugs";
import {
  allPairReadings,
  hasPairReading,
  pairProseText,
} from "@/features/daily/pairsData";

/**
 * Interpretive copy filled from sourced writing. Leave "" until provided.
 * Do not invent transit or compatibility paragraphs.
 */
export const HOROSCOPE_TRANSIT_COPY: Record<TropicalSignSlug, string> = {
  aries: "",
  taurus: "",
  gemini: "",
  cancer: "",
  leo: "",
  virgo: "",
  libra: "",
  scorpio: "",
  sagittarius: "",
  capricorn: "",
  aquarius: "",
  pisces: "",
};

export const RETROGRADE_EXPLAINER =
  "A retrograde means a planet looks as if it is moving backward from Earth for a while. Retrograde flags and signs for the civil date use Swiss Ephemeris positions at noon UTC through the Inner Light API. Station dates in the tables come from the site sky catalog, also computed with Swiss Ephemeris tropical longitudes and stored as exact UTC times. This page lists which planets are retrograde today, when each turns direct when that date is in the catalog, and the next retrograde and direct stations.";

export const MOON_PHASE_NOTE =
  "Phase, illumination and age come from the angle between the Sun and the Moon for today. The next phase time and the Next phases table come from the dated station list on this site. Tithi on the Panchang page is a related lunar day count for a chosen city.";

/**
 * 78 unordered tropical sun-sign pairs, including same-sign (C(12,2)+12).
 * Key is `{earlier}-{later}` in zodiac order (aries…pisces).
 * Prose is the hand-written reading fields joined for word-floor checks.
 */
export const COMPATIBILITY_COPY: Record<string, string> = Object.fromEntries(
  Object.entries(allPairReadings()).map(([key, entry]) => [
    key,
    pairProseText(entry, extendedProseParts(getPairExtended(key))),
  ]),
);

/**
 * A pair page is thin until its reading exists in pairs.json.
 */
export function hasCompatibilityCopy(param: string): boolean {
  return hasPairReading(param);
}
