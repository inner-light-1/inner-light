// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export type MoonSightingGuide = {
  slug: string;
  title: string;
  metadataTitle: string;
  metadataDescription: string;
  shortDescription: string;
  /** Multi-paragraph about section; paragraphs separated by blank lines. */
  about: string;
  /** Civil evenings typically watched after astronomical new moon. Not a declared Eid date. */
  watchDates: readonly string[];
  citySlugs: readonly string[];
};

const EID_CITIES = [
  "riyadh",
  "jeddah",
  "dubai",
  "doha",
  "delhi",
  "kuala-lumpur",
  "singapore",
  "london",
  "new-york",
] as const;

/**
 * Next Eid al-Fitr after September 2026. Astronomical new moon is 8 Mar 2027
 * around 09:00 UTC. Committees typically watch the evenings of 8 and 9 March.
 * Official Eid is announced locally and is not a single civil date here.
 */
export const MOON_SIGHTING_GUIDES: readonly MoonSightingGuide[] = [
  {
    slug: "eid-al-fitr-2027",
    title: "Eid al-Fitr 2027",
    metadataTitle: "Eid al-Fitr 2027 | Moon at sunset | Inner Light",
    metadataDescription:
      "The Moon's elongation from the Sun and its altitude at sunset on the evenings of 8 and 9 March 2027. Official Eid dates are confirmed by local moon-sighting authorities and can vary by country.",
    shortDescription:
      "The Moon's position at sunset on the evenings committees typically watch, not a single declared Eid date.",
    about: `Eid al-Fitr marks the end of Ramadan, the Islamic month of fasting, and is one of the two major festivals in Islam, celebrated with communal prayer, festive meals, new clothes, and gift-giving, especially for children.

Unlike the Hindu festivals on this site, Eid al-Fitr's date is set by the Islamic lunar calendar and traditionally confirmed by the sighting of the new moon, which is why the exact date can vary by a day depending on region and local moon-sighting practice rather than being fixed purely by astronomical calculation in advance.`,
    watchDates: ["2027-03-08", "2027-03-09"],
    citySlugs: EID_CITIES,
  },
];

export function getMoonSightingGuide(slug: string): MoonSightingGuide | undefined {
  return MOON_SIGHTING_GUIDES.find((guide) => guide.slug === slug);
}

export function requireMoonSightingGuide(slug: string): MoonSightingGuide {
  const guide = getMoonSightingGuide(slug);
  if (!guide) {
    throw new Error(`missing moon-sighting guide ${slug}`);
  }
  return guide;
}
