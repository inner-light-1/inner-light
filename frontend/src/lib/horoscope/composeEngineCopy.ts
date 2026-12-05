// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

// SAMPLE MODULE: long prose strings are placeholders in the public AGPL source.
// Production overlays the original from the private content package (src-content/).
import { degreeInSign, exactAspect, type ExactAspect } from "@/lib/horoscope/exactAspect";
import { titleCaseSign } from "@/lib/horoscope/houseMath";
import {
  RULER_DISPLAY_NAME,
  SIGN_RULERS,
  type RulerPlanetKey,
} from "@/lib/horoscope/signRulers";
import type {
  HouseNumber,
  HoroscopeSignSlug,
} from "@/lib/horoscope/types";

export type PlanetSpot = {
  key: RulerPlanetKey;
  name: string;
  longitude: number;
  sign: HoroscopeSignSlug;
  degreeInSign: number;
  retrograde: boolean;
};

export type MoonDayForecast = {
  date: string;
  moonSign: HoroscopeSignSlug;
  house: HouseNumber;
  /** Civil UTC date when the Moon next changes sign (may be this day or later). */
  moonChangesSignOn: string | null;
};

/** Whole-sign house focus — wording differs by house index, not only by sign name. */
const HOUSE_FOCUS: Record<
  HouseNumber,
  { field: string; action: string; stake: string }
> = {
  1: {
    field: "Sample copy.",
    action: "Sample copy.",
    stake: "Sample copy.",
  },
  2: {
    field: "Sample copy.",
    action: "Sample copy.",
    stake: "Sample copy.",
  },
  3: {
    field: "Sample copy.",
    action: "Sample copy.",
    stake: "Sample copy.",
  },
  4: {
    field: "Sample copy.",
    action: "Sample copy.",
    stake: "Sample copy.",
  },
  5: {
    field: "Sample copy.",
    action: "Sample copy.",
    stake: "Sample copy.",
  },
  6: {
    field: "Sample copy.",
    action: "Sample copy.",
    stake: "Sample copy.",
  },
  7: {
    field: "Sample copy.",
    action: "Sample copy.",
    stake: "Sample copy.",
  },
  8: {
    field: "Sample copy.",
    action: "Sample copy.",
    stake: "Sample copy.",
  },
  9: {
    field: "Sample copy.",
    action: "Sample copy.",
    stake: "Sample copy.",
  },
  10: {
    field: "Sample copy.",
    action: "Sample copy.",
    stake: "Sample copy.",
  },
  11: {
    field: "Sample copy.",
    action: "Sample copy.",
    stake: "Sample copy.",
  },
  12: {
    field: "Sample copy.",
    action: "Sample copy.",
    stake: "Sample copy.",
  },
};

function fmtDeg(degree: number): string {
  return `${degree.toFixed(1)}°`;
}

export function formatPlanetSpot(spot: PlanetSpot): string {
  const motion = spot.retrograde ? "retrograde" : "direct";
  return `Sample copy ${spot.name} ${titleCaseSign(spot.sign)} ${fmtDeg(spot.degreeInSign)} ${motion}.`;
}

export function formatAspectLine(
  left: string,
  right: string,
  aspect: ExactAspect | null,
  separation: number,
): string {
  if (!aspect) {
    return `Sample copy ${left} ${right} ${separation.toFixed(1)}.`;
  }
  return `Sample copy ${left} ${aspect.name} ${right} ${aspect.angle} ${aspect.orb.toFixed(1)}.`;
}

/** One plain moon-phase sentence (no degree math). */
export function phaseLineFor(phaseName: string, moonSign: HoroscopeSignSlug): string {
  return `Sample copy ${phaseName.toLowerCase()} ${titleCaseSign(moonSign)}.`;
}

/** One sentence per retrograde planet among the classical seven. */
export function retrogradeLinesFor(
  retrograde: Record<RulerPlanetKey, boolean>,
): string[] {
  const order: RulerPlanetKey[] = [
    "mercury",
    "venus",
    "mars",
    "jupiter",
    "saturn",
  ];
  const lines: string[] = [];
  for (const key of order) {
    if (!retrograde[key]) continue;
    const name = RULER_DISPLAY_NAME[key];
    lines.push(`${name} is retrograde today.`);
  }
  return lines;
}

const ASPECT_TARGETS: RulerPlanetKey[] = [
  "sun",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
];

/**
 * Strongest major aspect from the Moon to Sun/Mercury/Venus/Mars/Jupiter/Saturn
 * (smallest orb wins). Returns a readable line with no mid-number splits.
 */
export function moonStrongestAspectLine(
  planets: Record<RulerPlanetKey, number>,
  signOf: (longitude: number) => HoroscopeSignSlug,
): string {
  const moonLon = planets.moon;
  let best: {
    key: RulerPlanetKey;
    aspect: ExactAspect;
  } | null = null;

  for (const key of ASPECT_TARGETS) {
    const aspect = exactAspect(moonLon, planets[key]);
    if (!aspect) continue;
    if (!best || aspect.orb < best.aspect.orb) {
      best = { key, aspect };
    }
  }

  const moonDeg = fmtDeg(degreeInSign(moonLon));
  if (!best) {
    return `Sample copy ${moonDeg}.`;
  }

  const otherLon = planets[best.key];
  const otherName = RULER_DISPLAY_NAME[best.key];
  const otherDeg = fmtDeg(degreeInSign(otherLon));
  const otherSign = titleCaseSign(signOf(otherLon));
  return `Sample copy ${best.aspect.name} ${otherName} ${otherDeg} ${otherSign} ${best.aspect.orb.toFixed(1)}.`;
}

/**
 * One short sky pointer that still embeds this sign's Moon house so it is not
 * identical across the twelve pages.
 */
export function skyPointerLine(
  signSlug: HoroscopeSignSlug,
  house: HouseNumber,
  moonSign: HoroscopeSignSlug,
  moonDegree: number,
): string {
  return `Sample copy ${fmtDeg(moonDegree)} ${titleCaseSign(moonSign)} ${house} ${titleCaseSign(signSlug)}.`;
}

/**
 * Two interpretive sentences that each cite house, Moon degree, and a stake.
 * Templates are house-keyed so signs do not differ by name swap alone.
 */
export function houseSentences(args: {
  signSlug: HoroscopeSignSlug;
  house: HouseNumber;
  moonSign: HoroscopeSignSlug;
  moonDegree: number;
  date: string;
}): [string, string] {
  const focus = HOUSE_FOCUS[args.house];
  const sign = titleCaseSign(args.signSlug);
  const moon = titleCaseSign(args.moonSign);
  const deg = fmtDeg(args.moonDegree);
  return [
    `Sample copy ${args.house} ${sign} ${deg} ${moon} ${args.date} ${focus.field}.`,
    `Sample copy ${sign} ${focus.stake} ${focus.action} ${deg} ${moon}.`,
  ];
}

export function methodLine(args: {
  signSlug: HoroscopeSignSlug;
  house: HouseNumber;
  moonDegree: number;
  moonSign: HoroscopeSignSlug;
}): string {
  return `Sample copy ${titleCaseSign(args.signSlug)} ${args.house} ${fmtDeg(args.moonDegree)} ${titleCaseSign(args.moonSign)}.`;
}

export function rulingPlanetLine(spot: PlanetSpot, signSlug: HoroscopeSignSlug): string {
  return `Sample copy ${titleCaseSign(signSlug)} ${formatPlanetSpot(spot)}.`;
}

export function nextDayLine(day: MoonDayForecast, signSlug: HoroscopeSignSlug): string {
  const sign = titleCaseSign(signSlug);
  const moon = titleCaseSign(day.moonSign);
  const change =
    day.moonChangesSignOn != null
      ? `Sample copy ${day.moonChangesSignOn}.`
      : "";
  return `Sample copy ${day.date} ${moon} ${day.house} ${sign} ${change}.`;
}

export function buildRulerSpot(
  signSlug: HoroscopeSignSlug,
  longitudes: Record<RulerPlanetKey, number>,
  retrograde: Record<RulerPlanetKey, boolean>,
  signOf: (longitude: number) => HoroscopeSignSlug,
): PlanetSpot {
  const key = SIGN_RULERS[signSlug];
  const longitude = longitudes[key];
  return {
    key,
    name: RULER_DISPLAY_NAME[key],
    longitude,
    sign: signOf(longitude),
    degreeInSign: degreeInSign(longitude),
    retrograde: retrograde[key],
  };
}

export { SIGN_RULERS, RULER_DISPLAY_NAME, degreeInSign, exactAspect };
