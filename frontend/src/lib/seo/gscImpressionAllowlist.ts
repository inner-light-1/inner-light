// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Paths and cities with Search Console impressions (Pages.csv export).
 * Rule: never noindex a URL that has impressions. Day-variant paths in this
 * list 301 to the city today URL (?date=); the city slug stays indexable via
 * GSC_IMPRESSION_CITIES.
 *
 * Refresh by re-running scripts/analyze-gsc-pages.ts against a new export
 * and updating this file.
 */

/**
 * Exact pathnames (no trailing slash) with impressions > 0.
 * Day-variant paths below are historical GSC hits that 301 to the city today
 * URL — keep the city in GSC_IMPRESSION_CITIES so equity is not dropped.
 * Personality URLs 301 to /astrology/signs/{sign}; those sign profiles are listed
 * as the live owners.
 */
export const GSC_IMPRESSION_PATHS = [
  "/",
  "/astrology/compatibility/leo-sagittarius",
  // Live owners after personality → signs merge (old /personality URLs 308 here)
  "/astrology/signs/pisces",
  "/astrology/signs/sagittarius",
  "/astrology/horoscope/pisces/personality",
  "/astrology/horoscope/sagittarius/personality",
  "/astrology/horoscope/sagittarius/weekly",
  "/astrology/horoscope/virgo/weekly",
  "/blog/mercury-retrograde-scorpio-each-sign",
  "/blog/mercury-retrograde-2026-full-calendar",
  "/blog/mercury-retrograde-october-2026",
  "/learn/houses",
  "/learn/how-to-read-a-vedic-chart",
  "/learn/lagna",
  "/learn/moon-sign",
  "/learn/nakshatra/uttara-ashadha",
  "/learn/nakshatras",
  "/learn/natal-chart",
  "/learn/panchang",
  "/learn/sidereal-vs-tropical",
  "/learn/transits",
  "/learn/yoga",
  "/numerology/life-path-calculator",
  "/panchang/agra/tomorrow",
  "/panchang/choghadiya/gold-coast/yesterday",
  "/panchang/choghadiya/hamilton",
  "/panchang/choghadiya/houston/yesterday",
  "/panchang/choghadiya/irving",
  "/panchang/choghadiya/jaipur/yesterday",
  "/panchang/choghadiya/jodhpur",
  "/panchang/choghadiya/kanpur",
  "/panchang/choghadiya/las-vegas",
  "/panchang/choghadiya/leicester/tomorrow",
  "/panchang/choghadiya/los-angeles",
  "/panchang/choghadiya/markham/tomorrow",
  "/panchang/choghadiya/milton-keynes/yesterday",
  "/panchang/choghadiya/montreal/yesterday",
  "/panchang/choghadiya/muscat/tomorrow",
  "/panchang/choghadiya/newcastle",
  "/panchang/choghadiya/nottingham/yesterday",
  "/panchang/choghadiya/ottawa/tomorrow",
  "/panchang/choghadiya/patna/tomorrow",
  "/panchang/choghadiya/sharjah",
  "/panchang/choghadiya/sugar-land/tomorrow",
  "/panchang/choghadiya/sunnyvale",
  "/panchang/choghadiya/varanasi",
  "/panchang/delhi",
  "/panchang/edmonton/tomorrow",
  "/panchang/gurugram",
  "/panchang/hamilton",
  "/panchang/jeddah/yesterday",
  "/panchang/leeds/tomorrow",
  "/panchang/los-angeles",
  "/panchang/luton/tomorrow",
  "/panchang/orlando/tomorrow",
  "/panchang/sacramento/yesterday",
  "/panchang/sharjah",
  "/panchang/sunnyvale",
] as const;

/**
 * Cities that appear on any panchang/choghadiya URL with impressions.
 * Today pages for these cities stay indexable even outside the wave-1 lists.
 */
export const GSC_IMPRESSION_CITIES = [
  "agra",
  "delhi",
  "edmonton",
  "gold-coast",
  "gurugram",
  "hamilton",
  "houston",
  "irving",
  "jaipur",
  "jeddah",
  "jodhpur",
  "kanpur",
  "las-vegas",
  "leeds",
  "leicester",
  "los-angeles",
  "luton",
  "markham",
  "milton-keynes",
  "montreal",
  "muscat",
  "newcastle",
  "nottingham",
  "orlando",
  "ottawa",
  "patna",
  "sacramento",
  "sharjah",
  "sugar-land",
  "sunnyvale",
  "varanasi",
] as const;

export const GSC_IMPRESSION_PATH_SET = new Set<string>(GSC_IMPRESSION_PATHS);
export const GSC_IMPRESSION_CITY_SET = new Set<string>(GSC_IMPRESSION_CITIES);
