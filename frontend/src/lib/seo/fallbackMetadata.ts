// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { pageMetadata } from "@/lib/seo/pageMetadata";

/**
 * Type-specific metadata when a dynamic slug/section is invalid.
 * Prefer these over returning `{}` (which falls back to the site-wide defaults).
 */
export function horoscopeFallbackMetadata(): Metadata {
  return pageMetadata({
    title: "Daily Horoscope",
    description:
      "Daily tropical-sign horoscopes with love, career, money, and wellbeing readings based on real planetary positions.",
    canonical: "/astrology/horoscope",
  });
}

export function panchangCityFallbackMetadata(): Metadata {
  return pageMetadata({
    title: "Panchang",
    description:
      "The five limbs of the Hindu calendar for any date and place: Tithi, Nakshatra, Yoga, Karana, and Vaara, with sunrise and local muhurta windows.",
    canonical: "/panchang",
  });
}

export function choghadiyaCityFallbackMetadata(): Metadata {
  return pageMetadata({
    title: "Choghadiya",
    description:
      "Eight daytime and eight nighttime muhurta windows timed from local sunrise and sunset for any date and place.",
    canonical: "/panchang/choghadiya",
  });
}
