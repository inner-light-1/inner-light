// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { AstroTone, TermEntry } from "./types";

function planet(
  devanagari: string,
  transliteration: string,
  english: string,
  glyph: string,
  color: AstroTone,
): TermEntry {
  return {
    devanagari,
    transliteration,
    sanskritDisplay: `${devanagari} (${transliteration})`,
    english,
    glyph,
    color,
  };
}

/** Nine grahas, including Rahu and Ketu. English matches rashi_lord / nakshatra_lord. */
export const PLANETS = {
  surya: planet("सूर्य", "Surya", "Sun", "☉", "primary-container"),
  chandra: planet("चन्द्र", "Chandra", "Moon", "☽", "secondary-fixed-dim"),
  mangala: planet("मङ्गल", "Mangala", "Mars", "♂", "error"),
  budha: planet("बुध", "Budha", "Mercury", "☿", "planet-mercury"),
  guru: planet("गुरु", "Guru", "Jupiter", "♃", "tertiary-container"),
  shukra: planet("शुक्र", "Shukra", "Venus", "♀", "primary-fixed-dim"),
  shani: planet("शनि", "Shani", "Saturn", "♄", "secondary"),
  rahu: planet("राहु", "Rahu", "Rahu", "☊", "on-secondary-fixed-variant"),
  ketu: planet("केतु", "Ketu", "Ketu", "☋", "inverse-surface"),
  /** Outer planets for Western lists (glyphs so every retrograde row has an icon). */
  uranus: planet("यूरेनस", "Uranus", "Uranus", "♅", "outline"),
  neptune: planet("नेपच्यून", "Neptune", "Neptune", "♆", "secondary-container"),
  pluto: planet("प्लूटो", "Pluto", "Pluto", "♇", "inverse-surface"),
} as const;

export type PlanetKey = keyof typeof PLANETS;
