// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export type MajorAspectName =
  | "conjunction"
  | "sextile"
  | "square"
  | "trine"
  | "opposition";

export type ExactAspect = {
  name: MajorAspectName;
  /** Exact aspect angle in degrees. */
  angle: number;
  /** Absolute orb from exact, in degrees. */
  orb: number;
  /** Shortest ecliptic separation between the two longitudes. */
  separation: number;
};

const MAJORS: ReadonlyArray<{ name: MajorAspectName; angle: number; orb: number }> = [
  { name: "conjunction", angle: 0, orb: 8 },
  { name: "sextile", angle: 60, orb: 6 },
  { name: "square", angle: 90, orb: 7 },
  { name: "trine", angle: 120, orb: 7 },
  { name: "opposition", angle: 180, orb: 8 },
];

/** Shortest arc between two ecliptic longitudes (0–180). */
export function circularSeparation(a: number, b: number): number {
  let d = Math.abs(((a % 360) + 360) % 360 - (((b % 360) + 360) % 360));
  if (d > 180) d = 360 - d;
  return d;
}

/** Degree within the current 30° sign (0 ≤ x < 30). */
export function degreeInSign(longitude: number): number {
  const norm = ((longitude % 360) + 360) % 360;
  return norm % 30;
}

/**
 * Nearest major aspect within its orb, or null when none apply.
 * Orb is absolute distance from the exact aspect angle.
 */
export function exactAspect(aLongitude: number, bLongitude: number): ExactAspect | null {
  const separation = circularSeparation(aLongitude, bLongitude);
  let best: ExactAspect | null = null;
  for (const major of MAJORS) {
    const orb = Math.abs(separation - major.angle);
    if (orb > major.orb) continue;
    if (!best || orb < best.orb) {
      best = {
        name: major.name,
        angle: major.angle,
        orb,
        separation,
      };
    }
  }
  return best;
}
