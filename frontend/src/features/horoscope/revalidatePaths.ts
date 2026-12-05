// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { TROPICAL_SIGN_SLUGS } from "@/features/daily/signSlugs";
import { horoscopePath } from "@/features/horoscope/paths";

/** HTML cache for the hub, daily, weekly, and monthly readings. n8n purges this at 00:05 UTC. */
export const HOROSCOPE_PAGE_REVALIDATE_SECONDS = 86400;

/** Period pages that carry date-sensitive reading copy (guides are static). */
const READING_PERIODS = ["yesterday", "tomorrow", "weekly", "monthly"] as const;

/**
 * Every ISR path that can show a different reading after UTC midnight.
 * Today lives at the bare `/astrology/horoscope/[sign]` URL (no `/today` segment).
 */
export function horoscopeReadingPaths(): string[] {
  const paths: string[] = ["/astrology/horoscope"];
  for (const sign of TROPICAL_SIGN_SLUGS) {
    paths.push(horoscopePath(sign));
    for (const period of READING_PERIODS) {
      // ISR still targets section URLs; public links use horoscopePath() final URLs.
      paths.push(`/astrology/horoscope/${sign}/${period}`);
    }
  }
  return paths;
}
