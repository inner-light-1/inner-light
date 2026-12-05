// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

// SAMPLE MODULE: long prose strings are placeholders in the public AGPL source.
// Production overlays the original from the private content package (src-content/).
// Short-form punchlines for social cards (Reels/Shorts templates).
// Keyed by (category, planet), not house, since a one-line hook doesn't
// need house-level specificity the way the two-sentence site copy does.
// 5 categories x 7 planets x 5 variants = 175 lines.
// Selected via the SAME salt convention as the long-form banks
// (`${slug}|${date}|${category}|short`), so it's deterministic per sign/day
// and independent of whatever variant the long-form line picked.

import { pickVariant } from "@/features/horoscope/prose";
import type { HoroscopeCategory, HoroscopeSignal } from "@/features/horoscope/types";

export const SHORT_COPY: Record<HoroscopeCategory, Record<string, readonly string[] | undefined>> = {
  general: {
    sun: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    moon: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    mercury: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    venus: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    mars: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    jupiter: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    saturn: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },

  love: {
    sun: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    moon: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    mercury: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    venus: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    mars: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    jupiter: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    saturn: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },

  career: {
    sun: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    moon: [
      "Patience brings progress.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    mercury: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    venus: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    mars: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    jupiter: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    saturn: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },

  money: {
    sun: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    moon: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    mercury: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    venus: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    mars: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    jupiter: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    saturn: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },

  health: {
    sun: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    moon: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    mercury: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    venus: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    mars: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    jupiter: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    saturn: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
};

/** Count of short-form punchlines across every (category, planet) bank. */
export function shortCopyLineCount(): number {
  let total = 0;
  for (const planets of Object.values(SHORT_COPY)) {
    for (const lines of Object.values(planets)) {
      total += lines?.length ?? 0;
    }
  }
  return total;
}

/**
 * One punchline for a category's winning signal, picked with the long-form
 * `pickVariant` under a `|short` salt so it never tracks the long-form choice.
 * Returns null when the bank has no entry for this (category, planet) pair:
 * a missing line is a content gap, not a reason to fail the caller.
 */
export function shortLineForSignal(signal: HoroscopeSignal, salt: string): string | null {
  const lines = SHORT_COPY[signal.category]?.[signal.planetKey];
  if (!lines?.length) {
    console.warn(
      `Sample copy ${signal.category} ${signal.planetKey}.`,
    );
    return null;
  }
  return pickVariant(`${salt}|short`, lines);
}
