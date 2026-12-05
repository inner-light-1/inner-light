// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Prebuild: guides, observances JSON, and city-depth festival rows must agree.
 * Also fail if any mid-month sample cell is n/a.
 */
import assert from "node:assert/strict";

import { civilDateForCity, getFestivalGuide } from "@/features/guides/content/festivals2026";
import {
  FESTIVAL_IDS,
  observeFestivalDate,
  type FestivalId,
} from "@/features/guides/lib/observeFestivalCivilDate";
import monthSamples from "@/features/panchang/data/city-month-samples-2026.json";
import { ALMANAC_CITIES } from "@/shared/config/cities";

const EXPECTED: { id: FestivalId; city: string; date: string }[] = [
  { id: "dhanteras", city: "delhi", date: "2026-11-06" },
  { id: "dhanteras", city: "new-york", date: "2026-11-06" },
  { id: "diwali", city: "delhi", date: "2026-11-08" },
  { id: "diwali", city: "new-york", date: "2026-11-08" },
  { id: "naraka-chaturdashi", city: "delhi", date: "2026-11-08" },
  { id: "naraka-chaturdashi", city: "new-york", date: "2026-11-07" },
  { id: "govardhan-puja", city: "delhi", date: "2026-11-10" },
  { id: "govardhan-puja", city: "new-york", date: "2026-11-09" },
  { id: "bhai-dooj", city: "delhi", date: "2026-11-11" },
  { id: "bhai-dooj", city: "new-york", date: "2026-11-10" },
];

const GUIDE_SLUG: Partial<Record<FestivalId, string>> = {
  dhanteras: "dhanteras",
  "bhai-dooj": "bhai-dooj",
  "naraka-chaturdashi": "naraka-chaturdashi",
  "govardhan-puja": "govardhan-puja",
  diwali: "diwali-muhurat-2026",
};

function main(): void {
  const dhanterasGuide = getFestivalGuide("dhanteras");
  assert.equal(dhanterasGuide?.sunrise, "06:36:22", "dhanteras sunrise placeholder");
  assert.equal(dhanterasGuide?.sunset, "17:32:46", "dhanteras sunset placeholder");
  assert.equal(dhanterasGuide?.moonrise, "03:40:42", "dhanteras moonrise placeholder");

  for (const row of EXPECTED) {
    assert.equal(
      observeFestivalDate(row.id, row.city),
      row.date,
      `${row.id} ${row.city}`,
    );
  }

  for (const city of ALMANAC_CITIES) {
    for (const id of FESTIVAL_IDS) {
      const engineDate = observeFestivalDate(id, city.slug);
      const guideSlug = GUIDE_SLUG[id];
      if (!guideSlug) continue;
      const guide = getFestivalGuide(guideSlug);
      if (!guide) {
        throw new Error(`Missing guide for ${guideSlug}`);
      }
      const guideDate = civilDateForCity(guide, city.slug);
      if (guideDate !== engineDate) {
        throw new Error(
          `Disagree ${id} ${city.slug}: engine=${engineDate} guide=${guideDate}`,
        );
      }
    }

    const months = (monthSamples as { cities: Record<string, { sunrise: string; sunset: string; dayLength: string; rahuLength: string; date: string }[]> }).cities[
      city.slug
    ];
    if (!months || months.length !== 12) {
      throw new Error(`Month samples missing for ${city.slug}`);
    }
    for (const month of months) {
      for (const key of ["sunrise", "sunset", "dayLength", "rahuLength"] as const) {
        if (!month[key] || month[key] === "n/a") {
          throw new Error(`n/a month cell ${city.slug} ${month.date} ${key}`);
        }
      }
    }
  }

  console.log(
    `check-festival-dates: ${ALMANAC_CITIES.length} cities, ${FESTIVAL_IDS.length} festivals, guides agree, no n/a month cells`,
  );
}

main();
