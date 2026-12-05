// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { resolveSignKey, type SignKey } from "@/shared/i18n/labels";

/** English lowercase slugs for public horoscope / compatibility URLs (Aries → aries). */
export const TROPICAL_SIGN_SLUGS = [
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

export type TropicalSignSlug = (typeof TROPICAL_SIGN_SLUGS)[number];

const SLUG_SET = new Set<string>(TROPICAL_SIGN_SLUGS);

export function isTropicalSignSlug(value: string): value is TropicalSignSlug {
  return SLUG_SET.has(value);
}

export function signKeyFromTropicalSlug(slug: string): SignKey | undefined {
  if (!isTropicalSignSlug(slug)) return undefined;
  return resolveSignKey(slug);
}

export function tropicalSignIndex(slug: TropicalSignSlug): number {
  return TROPICAL_SIGN_SLUGS.indexOf(slug);
}
