// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { signFromSidereal } from "@/features/sky/lib/fromLongitude";
import type { PlanetaryPositions } from "@/shared/api/types";
import { SIGN_KEYS, SIGNS, type SignKey } from "@/shared/i18n/labels";

export const TRANSIT_BODIES = [
  { key: "sun", name: "Sun" },
  { key: "moon", name: "Moon" },
  { key: "mercury", name: "Mercury" },
  { key: "venus", name: "Venus" },
  { key: "mars", name: "Mars" },
  { key: "jupiter", name: "Jupiter" },
  { key: "saturn", name: "Saturn" },
] as const;

export type TransitBodyKey = (typeof TRANSIT_BODIES)[number]["key"];

export type TransitPlacement = {
  key: TransitBodyKey;
  name: string;
  signKey: SignKey;
  signName: string;
  house: number;
  longitude: number;
  retrograde: boolean;
};

/** Whole-sign house of a tropical planet counted from the natal Sun sign as house 1. */
export function houseFromSunSign(planetSign: SignKey, sunSign: SignKey): number {
  const planetIndex = SIGN_KEYS.indexOf(planetSign);
  const sunIndex = SIGN_KEYS.indexOf(sunSign);
  if (planetIndex < 0 || sunIndex < 0) return 1;
  return ((planetIndex - sunIndex + 12) % 12) + 1;
}

/** Signed shortest tropical motion in degrees. Negative = apparent retrograde. */
export function longitudeDelta(fromDeg: number, toDeg: number): number {
  let delta = (toDeg - fromDeg) % 360;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return delta;
}

export function isRetrogradeMotion(yesterdayDeg: number, todayDeg: number): boolean {
  return longitudeDelta(yesterdayDeg, todayDeg) < -0.08;
}

export function placementsFromPositions(
  positions: PlanetaryPositions,
  sunSign: SignKey,
  previous?: PlanetaryPositions | null,
): TransitPlacement[] {
  return TRANSIT_BODIES.map((body) => {
    const signKey = signFromSidereal(positions[body.key].tropical);
    const longitude = positions[body.key].tropical;
    const retrograde =
      previous != null ? isRetrogradeMotion(previous[body.key].tropical, longitude) : false;
    return {
      key: body.key,
      name: body.name,
      signKey,
      signName: SIGNS[signKey].english,
      house: houseFromSunSign(signKey, sunSign),
      longitude,
      retrograde: body.key === "sun" || body.key === "moon" ? false : retrograde,
    };
  });
}

export function signStep(a: SignKey, b: SignKey): number {
  const ia = SIGN_KEYS.indexOf(a);
  const ib = SIGN_KEYS.indexOf(b);
  return (ia - ib + 12) % 12;
}

export type AspectName = "conjunction" | "sextile" | "square" | "trine" | "opposition";

export function aspectBetween(a: SignKey, b: SignKey): AspectName | null {
  const step = Math.min(signStep(a, b), signStep(b, a));
  if (step === 0) return "conjunction";
  if (step === 2) return "sextile";
  if (step === 3) return "square";
  if (step === 4) return "trine";
  if (step === 6) return "opposition";
  return null;
}
