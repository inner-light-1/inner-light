// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  isTropicalSignSlug,
  type TropicalSignSlug,
} from "@/features/daily/signSlugs";
import { getPairReadingForSigns } from "@/features/daily/pairsData";
import { compatibilityPath } from "@/features/daily/pairs";
import { tropicalSignIndex } from "@/features/daily/signSlugs";

/** First two sentences of a paragraph (fallback: whole string). */
export function firstTwoSentences(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  const matches = trimmed.match(/[^.!?]+[.!?]+(?:\s|$)/g);
  if (!matches || matches.length === 0) return trimmed;
  return matches
    .slice(0, 2)
    .map((part) => part.trim())
    .join(" ");
}

export function parseCompatibilityWidgetSigns(
  aRaw: string | string[] | undefined,
  bRaw: string | string[] | undefined,
): { a: TropicalSignSlug; b: TropicalSignSlug } {
  const aVal = Array.isArray(aRaw) ? aRaw[0] : aRaw;
  const bVal = Array.isArray(bRaw) ? bRaw[0] : bRaw;
  const a = aVal && isTropicalSignSlug(aVal) ? aVal : "aries";
  const b = bVal && isTropicalSignSlug(bVal) ? bVal : "taurus";
  return { a, b };
}

export function compatibilityWidgetPreview(
  a: TropicalSignSlug,
  b: TropicalSignSlug,
): { preview: string; href: string; param: string } {
  const [first, second] =
    tropicalSignIndex(a) <= tropicalSignIndex(b) ? [a, b] : [b, a];
  const reading = getPairReadingForSigns(first, second);
  const preview = reading
    ? `${reading.headline}. ${firstTwoSentences(reading.summary)}`
    : "";
  return {
    preview,
    href: compatibilityPath(a, b),
    param: `${first}-${second}`,
  };
}
