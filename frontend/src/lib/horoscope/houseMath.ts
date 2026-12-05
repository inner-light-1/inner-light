// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  HOROSCOPE_SIGN_SLUGS,
  type HoroscopeSignSlug,
  type HouseNumber,
} from "@/lib/horoscope/types";

export function signIndex(slug: HoroscopeSignSlug): number {
  return HOROSCOPE_SIGN_SLUGS.indexOf(slug);
}

/** Whole-sign house of the Moon counted from the reading sign as house 1. */
export function houseFromSignAndMoon(
  signSlug: HoroscopeSignSlug,
  moonSign: HoroscopeSignSlug,
): HouseNumber {
  const moonSignIndex = signIndex(moonSign);
  const readingIndex = signIndex(signSlug);
  return ((((moonSignIndex - readingIndex + 12) % 12) + 1) as HouseNumber);
}

export function titleCaseSign(slug: HoroscopeSignSlug): string {
  return slug.charAt(0).toUpperCase() + slug.slice(1);
}
