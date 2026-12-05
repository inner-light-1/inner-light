// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { signFromSidereal } from "@/features/sky/lib/fromLongitude";
import {
  HOROSCOPE_SIGN_SLUGS,
  type HoroscopeSignSlug,
} from "@/lib/horoscope/types";
import { SIGN_KEYS, type SignKey } from "@/shared/i18n/labels";

const SIGN_KEY_TO_SLUG: Record<SignKey, HoroscopeSignSlug> = {
  mesha: "aries",
  vrishabha: "taurus",
  mithuna: "gemini",
  karka: "cancer",
  simha: "leo",
  kanya: "virgo",
  tula: "libra",
  vrishchika: "scorpio",
  dhanu: "sagittarius",
  makara: "capricorn",
  kumbha: "aquarius",
  meena: "pisces",
};

export function signSlugFromKey(key: SignKey): HoroscopeSignSlug {
  return SIGN_KEY_TO_SLUG[key];
}

/** Tropical ecliptic longitude to lowercase sign slug. */
export function signSlugFromLongitude(longitude: number): HoroscopeSignSlug {
  return signSlugFromKey(signFromSidereal(longitude));
}

export function isHoroscopeSignSlug(value: string): value is HoroscopeSignSlug {
  return (HOROSCOPE_SIGN_SLUGS as readonly string[]).includes(value);
}

export function signKeyIndex(key: SignKey): number {
  return SIGN_KEYS.indexOf(key);
}
