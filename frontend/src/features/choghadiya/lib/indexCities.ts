// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { CORE_CHOGHADIYA_CITIES } from "@/lib/seo/recoveryCore";
import { shouldIndex } from "@/lib/seo/indexPolicy";
import { getAlmanacCity, type AlmanacCity } from "@/shared/config/cities";

/** Region order for the hub link list and the city index. */
export const CHOGHADIYA_CITY_REGIONS: {
  id: string;
  title: string;
  countries: readonly string[];
}[] = [
  { id: "gulf", title: "UAE and Oman", countries: ["United Arab Emirates", "Oman"] },
  { id: "india", title: "India", countries: ["India"] },
  { id: "usa", title: "United States", countries: ["United States"] },
  { id: "canada", title: "Canada", countries: ["Canada"] },
  { id: "uk", title: "United Kingdom", countries: ["United Kingdom"] },
  {
    id: "pacific",
    title: "Australia and New Zealand",
    countries: ["Australia", "New Zealand"],
  },
];

/**
 * The sixteen indexable Choghadiya city pages.
 * Starts from CORE_CHOGHADIYA_CITIES and drops any slug shouldIndex rejects,
 * so a non-indexable city is never linked.
 */
export function indexableChoghadiyaCities(): AlmanacCity[] {
  const cities: AlmanacCity[] = [];
  for (const slug of CORE_CHOGHADIYA_CITIES) {
    if (!shouldIndex(`/panchang/choghadiya/${slug}`)) continue;
    const city = getAlmanacCity(slug);
    if (city) cities.push(city);
  }
  return cities;
}

export function groupChoghadiyaCities<T extends { name: string; country: string }>(
  cities: readonly T[],
): { id: string; title: string; cities: T[] }[] {
  const used = new Set<T>();
  const groups = CHOGHADIYA_CITY_REGIONS.map((region) => {
    const members = cities.filter((city) => region.countries.includes(city.country));
    for (const city of members) used.add(city);
    return {
      id: region.id,
      title: region.title,
      cities: [...members].sort((a, b) => a.name.localeCompare(b.name)),
    };
  }).filter((group) => group.cities.length > 0);

  const rest = cities.filter((city) => !used.has(city));
  if (rest.length > 0) {
    groups.push({
      id: "other",
      title: "Other",
      cities: [...rest].sort((a, b) => a.name.localeCompare(b.name)),
    });
  }
  return groups;
}
