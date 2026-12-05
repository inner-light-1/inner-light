// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/** Lowercase tropical sign slugs used as bank keys. */
export const HOROSCOPE_SIGN_SLUGS = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
] as const;

export type HoroscopeSignSlug = (typeof HOROSCOPE_SIGN_SLUGS)[number];

export type HouseNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type MoonHouseBank = Record<HoroscopeSignSlug, Record<string, string>>;

/** Hand-written daily body for one sign x Moon house cell. */
export type MoonHouseReadingCell = {
  p1: string;
  p2: string;
  love: string;
  work: string;
  money: string;
  health: string;
  do: string;
  avoid: string;
};

export type MoonHouseReadingBank = Record<
  HoroscopeSignSlug,
  Record<string, MoonHouseReadingCell>
>;

export type HouseMetaEntry = {
  headline: string;
  area: string;
  do: string;
  avoid: string;
  love: string;
  work: string;
  money: string;
  health: string;
};

export type PhaseKey =
  | "new_moon"
  | "waxing_crescent"
  | "first_quarter"
  | "waxing_gibbous"
  | "full_moon"
  | "waning_gibbous"
  | "last_quarter"
  | "waning_crescent";

export type HouseMeta = {
  disclaimer: string;
  moonMood: Record<HoroscopeSignSlug, string>;
  houses: Record<string, HouseMetaEntry>;
  phases: Record<PhaseKey, string>;
  retrograde: {
    mercury: string;
    venus: string;
    both: string;
  };
  glossary: {
    moonSign: string;
    house: string;
    phase: string;
    retrograde: string;
  };
};

export type ComposedPlanetSpot = {
  key: string;
  name: string;
  longitude: number;
  sign: HoroscopeSignSlug;
  degreeInSign: number;
  retrograde: boolean;
};

export type ComposedExactAspect = {
  name: string;
  angle: number;
  orb: number;
  separation: number;
} | null;

export type ComposedMoonDay = {
  date: string;
  moonSign: HoroscopeSignSlug;
  house: HouseNumber;
  moonChangesSignOn: string | null;
};

export type ComposedReading = {
  signSlug: HoroscopeSignSlug;
  date: string;
  house: HouseNumber;
  moonSign: HoroscopeSignSlug;
  moonDegreeInSign: number;
  phaseKey: PhaseKey;
  phaseName: string;
  /** Bank p1 from moon-house-reading.json (verbatim). */
  paragraph: string;
  /** Bank p2 from moon-house-reading.json (verbatim). */
  paragraph2: string;
  /** First two sentences of p1 — meta description and intro lead. */
  introFromP1: string;
  headline: string;
  area: string;
  doToday: string;
  avoidToday: string;
  love: string;
  work: string;
  money: string;
  health: string;
  moonMood: string;
  /** One short sky pointer (includes this sign's Moon house). */
  skyPointerLine: string;
  /** One moon-phase sentence. */
  phaseLine: string;
  /** One line per retrograde planet. */
  retroLines: string[];
  /** @deprecated use retroLines. */
  retroLine: string | null;
  moonChangeLine: string | null;
  /** Moon's strongest major aspect to Sun/Mercury/Venus/Mars/Jupiter/Saturn. */
  moonAspectLine: string;
  rulingPlanet: ComposedPlanetSpot;
  rulingPlanetLine: string;
  moonRulerAspect: ComposedExactAspect;
  sunRulerAspect: ComposedExactAspect;
  moonRulerAspectLine: string;
  sunRulerAspectLine: string;
  nextDays: ComposedMoonDay[];
  nextDayLines: string[];
  methodLine: string;
  disclaimer: string;
  glossary: HouseMeta["glossary"];
  mercuryRetrograde: boolean;
  venusRetrograde: boolean;
};
