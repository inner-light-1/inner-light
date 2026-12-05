// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { TropicalSignSlug } from "@/features/daily/signSlugs";
import { TROPICAL_SIGN_SLUGS, tropicalSignIndex } from "@/features/daily/signSlugs";

export type CompatibilityPair = {
  a: TropicalSignSlug;
  b: TropicalSignSlug;
  param: string;
};

/** Unordered pairs including same-sign: C(12, 2) + 12 = 78. Zodiac order, a ≤ b. */
export function compatibilityPairs(): CompatibilityPair[] {
  const pairs: CompatibilityPair[] = [];
  for (let i = 0; i < TROPICAL_SIGN_SLUGS.length; i += 1) {
    for (let j = i; j < TROPICAL_SIGN_SLUGS.length; j += 1) {
      const a = TROPICAL_SIGN_SLUGS[i];
      const b = TROPICAL_SIGN_SLUGS[j];
      pairs.push({ a, b, param: `${a}-${b}` });
    }
  }
  return pairs;
}

export function parseCompatibilityParam(param: string): CompatibilityPair | undefined {
  const match = /^([a-z]+)-([a-z]+)$/.exec(param);
  if (!match) return undefined;
  const a = match[1];
  const b = match[2];
  const pair = compatibilityPairs().find((item) => item.a === a && item.b === b);
  if (!pair) return undefined;
  if (tropicalSignIndex(pair.a) > tropicalSignIndex(pair.b)) return undefined;
  return pair;
}

export function compatibilityPath(a: TropicalSignSlug, b: TropicalSignSlug): string {
  const [first, second] = tropicalSignIndex(a) <= tropicalSignIndex(b) ? [a, b] : [b, a];
  return `/astrology/compatibility/${first}-${second}`;
}
