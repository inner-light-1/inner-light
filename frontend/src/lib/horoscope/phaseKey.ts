// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { PhaseKey } from "@/lib/horoscope/types";
import { wrap360 } from "@/features/daily/moonPhase";

/**
 * Custom Moon-phase bands from Moon-minus-Sun elongation e (degrees, 0 to 360).
 * Boundaries are inclusive on the lower edge and exclusive on the upper edge,
 * except new_moon which wraps across 350 and 0.
 */
export const PHASE_ELONGATION_BANDS: ReadonlyArray<{
  key: PhaseKey;
  minInclusive: number;
  maxExclusive: number;
}> = [
  { key: "new_moon", minInclusive: 0, maxExclusive: 10 },
  { key: "waxing_crescent", minInclusive: 10, maxExclusive: 80 },
  { key: "first_quarter", minInclusive: 80, maxExclusive: 100 },
  { key: "waxing_gibbous", minInclusive: 100, maxExclusive: 170 },
  { key: "full_moon", minInclusive: 170, maxExclusive: 190 },
  { key: "waning_gibbous", minInclusive: 190, maxExclusive: 260 },
  { key: "last_quarter", minInclusive: 260, maxExclusive: 280 },
  { key: "waning_crescent", minInclusive: 280, maxExclusive: 350 },
  { key: "new_moon", minInclusive: 350, maxExclusive: 360 },
] as const;

export const PHASE_DISPLAY_NAMES: Record<PhaseKey, string> = {
  new_moon: "New Moon",
  waxing_crescent: "Waxing Crescent",
  first_quarter: "First Quarter",
  waxing_gibbous: "Waxing Gibbous",
  full_moon: "Full Moon",
  waning_gibbous: "Waning Gibbous",
  last_quarter: "Last Quarter",
  waning_crescent: "Waning Crescent",
};

/** Map elongation e (0-360) to the documented phase key table. */
export function phaseKeyFromElongation(elongation: number): PhaseKey {
  const e = wrap360(elongation);
  if (e < 10 || e >= 350) return "new_moon";
  if (e < 80) return "waxing_crescent";
  if (e < 100) return "first_quarter";
  if (e < 170) return "waxing_gibbous";
  if (e < 190) return "full_moon";
  if (e < 260) return "waning_gibbous";
  if (e < 280) return "last_quarter";
  return "waning_crescent";
}

export function phaseKeyFromLongitudes(sunLongitude: number, moonLongitude: number): PhaseKey {
  return phaseKeyFromElongation(wrap360(moonLongitude - sunLongitude));
}
