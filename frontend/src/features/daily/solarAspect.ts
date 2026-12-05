// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { TropicalSignSlug } from "@/features/daily/signSlugs";
import { tropicalSignIndex } from "@/features/daily/signSlugs";

const ASPECT_NAMES = [
  "Conjunction",
  "Semi-sextile",
  "Sextile",
  "Square",
  "Trine",
  "Quincunx",
  "Opposition",
] as const;

export type SolarAspect = {
  /** Shortest ecliptic arc between sign midpoints in 30° steps. */
  degrees: number;
  /** Classical name for that arc. */
  name: (typeof ASPECT_NAMES)[number];
  /** Steps along the zodiac (0–6). */
  steps: number;
};

/**
 * Geometric sun-sign aspect from zodiac order only — not a compatibility score.
 * Distances are exact multiples of 30° between sign starts.
 */
export function solarAspect(a: TropicalSignSlug, b: TropicalSignSlug): SolarAspect {
  const ia = tropicalSignIndex(a);
  const ib = tropicalSignIndex(b);
  const forward = (ib - ia + 12) % 12;
  const steps = Math.min(forward, 12 - forward);
  return {
    degrees: steps * 30,
    name: ASPECT_NAMES[steps],
    steps,
  };
}
