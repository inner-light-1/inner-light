// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  NAKSHATRA_STRUCTURE,
  NAKSHATRA_SPAN_DEG,
  PADA_SPAN_DEG,
  nakshatraLabel,
} from "@/features/learn/nakshatra/structure";
import { nakshatraFromSidereal, signFromSidereal, degreeInSign } from "@/features/sky/lib/fromLongitude";
import { PLANETS, SIGN_KEYS, type PlanetKey, type SignKey } from "@/shared/i18n/labels";
import { NAKSHATRA_VIMSHOTTARI_LORDS } from "@/shared/i18n/labels/nakshatras";

export { NAKSHATRA_SPAN_DEG, PADA_SPAN_DEG };

export function wrap360(longitude: number): number {
  return ((longitude % 360) + 360) % 360;
}

/** Degrees + minutes + seconds → decimal degrees (minutes/seconds may be negative only if degrees is). */
export function dmsToDecimal(degrees: number, minutes: number, seconds: number): number {
  const sign = degrees < 0 || Object.is(degrees, -0) ? -1 : 1;
  const abs = Math.abs(degrees) + Math.abs(minutes) / 60 + Math.abs(seconds) / 3600;
  return sign * abs;
}

export function signPlusDmsToLongitude(
  sign: SignKey,
  degrees: number,
  minutes: number,
  seconds: number,
): number {
  const index = SIGN_KEYS.indexOf(sign);
  const within = dmsToDecimal(degrees, minutes, seconds);
  return wrap360(index * 30 + within);
}

export type NakshatraConversion = {
  longitude: number;
  sign: SignKey;
  degreeInSign: number;
  nakshatraKey: ReturnType<typeof nakshatraFromSidereal>["key"];
  nakshatraNumber: number;
  nakshatraLabel: { english: string; transliteration: string };
  pada: number;
  lordKey: PlanetKey;
  lordLabel: { english: string; transliteration: string };
  offsetInNakshatra: number;
  spanDeg: number;
  padaSpanDeg: number;
};

export function convertLongitudeToNakshatra(longitude: number): NakshatraConversion {
  const wrapped = wrap360(longitude);
  const { key, pada } = nakshatraFromSidereal(wrapped);
  const structure = NAKSHATRA_STRUCTURE[key];
  const lordKey = NAKSHATRA_VIMSHOTTARI_LORDS[key];
  const lord = PLANETS[lordKey];
  const label = nakshatraLabel(key);
  return {
    longitude: wrapped,
    sign: signFromSidereal(wrapped),
    degreeInSign: degreeInSign(wrapped),
    nakshatraKey: key,
    nakshatraNumber: structure.number,
    nakshatraLabel: { english: label.english, transliteration: label.transliteration },
    pada,
    lordKey,
    lordLabel: { english: lord.english, transliteration: lord.transliteration },
    offsetInNakshatra: wrapped - structure.startLongitude,
    spanDeg: NAKSHATRA_SPAN_DEG,
    padaSpanDeg: PADA_SPAN_DEG,
  };
}
