// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  isChoghadiyaIndexCity,
  isPanchangIndexCity,
} from "@/lib/seo/indexPolicy";

import { ALMANAC_CITIES, type AlmanacCity } from "./cities";

/** Closest other almanac cities shown on a city page. */
export const NEARBY_CITY_COUNT = 3;

const EARTH_RADIUS_KM = 6371;

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Great-circle distance in kilometres. */
export function haversineKm(from: AlmanacCity, to: AlmanacCity): number {
  const dLat = toRad(to.latitude - from.latitude);
  const dLon = toRad(to.longitude - from.longitude);
  const lat1 = toRad(from.latitude);
  const lat2 = toRad(to.latitude);
  const chord =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(chord)));
}

/**
 * Geographically closest cities from ALMANAC_CITIES.
 * Prefers indexable neighbours (recovery-core aware via isPanchangIndexCity /
 * isChoghadiyaIndexCity) so internal links stay on indexable URLs.
 */
export function nearbyAlmanacCities(
  city: AlmanacCity,
  count: number = NEARBY_CITY_COUNT,
  kind: "panchang" | "choghadiya" = "panchang",
): AlmanacCity[] {
  const take = Math.max(1, count);
  const isIndexable =
    kind === "choghadiya" ? isChoghadiyaIndexCity : isPanchangIndexCity;
  const ranked = ALMANAC_CITIES.filter((other) => other.slug !== city.slug)
    .map((other) => ({ other, km: haversineKm(city, other) }))
    .sort((left, right) => {
      if (left.km !== right.km) return left.km - right.km;
      return left.other.slug.localeCompare(right.other.slug);
    });
  const indexable = ranked.filter((row) => isIndexable(row.other.slug));
  return indexable.slice(0, Math.min(take, indexable.length)).map((row) => row.other);
}
