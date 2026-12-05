// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { firstSentences, splitSentences } from "@/lib/horoscope/sentences";

/** Civil UTC date as "D Month YYYY" (e.g. 7 October 2026). */
export function formatHoroscopeDayLabel(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function firstSentence(text: string): string {
  return firstSentences(text, 1);
}

/**
 * Intro / meta description: first two sentences of bank p1 (decimal-safe).
 * Headline is unused for the lead so bank prose stays intact.
 */
export function answerLeadFromReading(_headline: string, paragraph: string): string {
  return firstSentences(paragraph, 2);
}

export { splitSentences };
