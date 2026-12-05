// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Moon phase names from Moon-minus-Sun elongation. The names and edges match
 * the horoscope phase table, so a day cannot be "Full" on one page and
 * "Waxing Gibbous" on another.
 */
/** Same names and edges as the horoscope phase table. */
export const MOON_PHASES = [
  "New Moon",
  "Waxing Crescent",
  "First Quarter",
  "Waxing Gibbous",
  "Full Moon",
  "Waning Gibbous",
  "Last Quarter",
  "Waning Crescent",
] as const;

export type MoonPhase = (typeof MOON_PHASES)[number];

export function wrap360(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

/** Elongation of the Moon from the Sun, 0–360. Same for tropical or sidereal longs. */
export function moonElongation(sunLongitude: number, moonLongitude: number): number {
  return wrap360(moonLongitude - sunLongitude);
}

/** Quarter names sit in a narrow band around 0°, 90°, 180°, and 270°. */
export function moonPhaseFromElongation(elongation: number): MoonPhase {
  const e = wrap360(elongation);
  if (e < 10 || e >= 350) return "New Moon";
  if (e < 80) return "Waxing Crescent";
  if (e < 100) return "First Quarter";
  if (e < 170) return "Waxing Gibbous";
  if (e < 190) return "Full Moon";
  if (e < 260) return "Waning Gibbous";
  if (e < 280) return "Last Quarter";
  return "Waning Crescent";
}

export function moonPhaseFromLongitudes(sunLongitude: number, moonLongitude: number): MoonPhase {
  return moonPhaseFromElongation(moonElongation(sunLongitude, moonLongitude));
}

/** Mean synodic month. Used only to estimate age and the next quarter from elongation. */
export const SYNODIC_MONTH_DAYS = 29.530588;

export const MAJOR_MOON_PHASES = [
  { name: "New Moon", elongation: 0 },
  { name: "First Quarter", elongation: 90 },
  { name: "Full Moon", elongation: 180 },
  { name: "Last Quarter", elongation: 270 },
] as const;

export type MajorMoonPhaseName = (typeof MAJOR_MOON_PHASES)[number]["name"];

export type NextMoonPhase = {
  name: MajorMoonPhaseName;
  degreesAway: number;
  approxDays: number;
};

/** Fraction 0–1 from the phase angle (0 at New, 1 at Full). */
export function moonIllumination(elongation: number): number {
  const radians = (wrap360(elongation) * Math.PI) / 180;
  return (1 - Math.cos(radians)) / 2;
}

/** Days since New Moon, from elongation. */
export function lunarAgeDays(elongation: number): number {
  return (wrap360(elongation) / 360) * SYNODIC_MONTH_DAYS;
}

/** Next of the four major phases after the current elongation. */
export function nextMajorMoonPhase(elongation: number): NextMoonPhase {
  const current = wrap360(elongation);
  const degPerDay = 360 / SYNODIC_MONTH_DAYS;
  for (const phase of MAJOR_MOON_PHASES) {
    if (phase.elongation > current + 0.25) {
      const degreesAway = phase.elongation - current;
      return {
        name: phase.name,
        degreesAway,
        approxDays: degreesAway / degPerDay,
      };
    }
  }
  const degreesAway = 360 - current;
  return {
    name: "New Moon",
    degreesAway,
    approxDays: degreesAway / degPerDay,
  };
}
