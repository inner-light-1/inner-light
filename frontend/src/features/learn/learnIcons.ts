// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ExploreIconName } from "@/features/discovery/catalog";
import type { LearnGroup } from "@/features/learn/types";

export const LEARN_GROUP_ICON: Record<LearnGroup, ExploreIconName> = {
  vedic: "vedic",
  panchang: "calendar",
  western: "chart",
  numerology: "numbers",
};

const ARTICLE_ICON: Record<string, ExploreIconName> = {
  kundli: "vedic",
  lagna: "sunrise",
  "moon-sign": "moon",
  nakshatras: "sparkle",
  houses: "grid",
  grahas: "orbit",
  "vimshottari-dasha": "orbit",
  "lahiri-ayanamsha": "vedic",
  "sidereal-vs-tropical": "connection",
  "manglik-dosha": "warning",
  "ashta-koota": "heart",
  "how-to-read-a-vedic-chart": "vedic",
  yogas: "sparkle",
  "rising-sign": "sunrise",
  panchang: "calendar",
  tithi: "moon",
  yoga: "sparkle",
  karana: "clock",
  "rahu-kala": "warning",
  choghadiya: "clock",
  "natal-chart": "chart",
  aspects: "connection",
  synastry: "heart",
  transits: "orbit",
  numerology: "numbers",
  "life-path": "numbers",
  "destiny-number": "numbers",
  "soul-urge": "heart",
  "personal-year": "calendar",
  "lo-shu-grid": "grid",
  "pythagorean-vs-chaldean": "connection",
  nakshatra: "moon",
};

export function iconForLearnArticle(slug: string, group: LearnGroup): ExploreIconName {
  return ARTICLE_ICON[slug] ?? LEARN_GROUP_ICON[group] ?? "sparkle";
}
