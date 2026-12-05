// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { NavLink } from "@/features/marketing/lib/nav";
import type { AstroTone } from "@/shared/i18n/labels";

export type ExploreIconName =
  | "sun"
  | "heart"
  | "briefcase"
  | "coins"
  | "pulse"
  | "chart"
  | "vedic"
  | "grid"
  | "moon"
  | "retrograde"
  | "calendar"
  | "clock"
  | "warning"
  | "numbers"
  | "connection"
  | "orbit"
  | "sparkle"
  | "sunrise"
  | "sunset"
  | "external";

export type ExploreItem = NavLink & {
  description?: string;
  icon?: ExploreIconName;
};

export const MARK_TONE: Record<ExploreIconName, AstroTone> = {
  sun: "tertiary",
  heart: "primary-fixed-dim",
  briefcase: "secondary",
  coins: "planet-mercury",
  pulse: "error",
  chart: "primary-container",
  vedic: "tertiary-container",
  grid: "secondary-container",
  moon: "secondary-fixed-dim",
  retrograde: "on-secondary-fixed-variant",
  calendar: "secondary",
  clock: "tertiary",
  warning: "error",
  numbers: "planet-mercury",
  connection: "primary-fixed-dim",
  orbit: "secondary",
  sparkle: "tertiary",
  sunrise: "tertiary",
  sunset: "primary-container",
  external: "secondary",
};

export type NextActionKey =
  | "horoscope"
  | "westernChart"
  | "vedicChart"
  | "navamsha"
  | "numerology"
  | "lifePath"
  | "moonPhase"
  | "retrogrades"
  | "compatibility"
  | "loveCalculator"
  | "synastry"
  | "dasha"
  | "moonSign"
  | "sunSign"
  | "ascendant";

export const NEXT_ACTIONS: Record<NextActionKey, ExploreItem[]> = {
  horoscope: [
    { href: "/love-calculator", label: "Love Calculator", description: "A name-based score, for play.", icon: "heart" },
    { href: "/astrology/compatibility", label: "Zodiac Compatibility", description: "How two Sun signs sit together.", icon: "heart" },
    { href: "/astrology/western-natal-chart", label: "Natal Chart", description: "Your chart, not only your Sun sign.", icon: "chart" },
  ],
  westernChart: [
    { href: "/astrology/synastry", label: "Synastry", description: "Compare two birth times.", icon: "connection" },
    { href: "/astrology/compatibility", label: "Zodiac Compatibility", description: "Sun-sign pairings.", icon: "heart" },
    { href: "/numerology", label: "Numerology", description: "Name and date, beside the sky.", icon: "numbers" },
  ],
  vedicChart: [
    { href: "/astrology/navamsha-chart", label: "Navamsha", description: "The D9 chart from the same Kundli.", icon: "grid" },
    { href: "/astrology/dasha", label: "Dasha", description: "Vimshottari periods from the Moon.", icon: "orbit" },
  ],
  navamsha: [
    { href: "/astrology/birth-chart", label: "Vedic Birth Chart (Kundli)", description: "Return to the D1 Kundli.", icon: "vedic" },
    { href: "/astrology/dasha", label: "Dasha", description: "Timing from the natal Moon.", icon: "orbit" },
  ],
  numerology: [
    { href: "/numerology/life-path-calculator", label: "Life Path", description: "The birth-date number alone.", icon: "numbers" },
    { href: "/astrology/western-natal-chart", label: "Natal Chart", icon: "chart" },
    { href: "/astrology/horoscope", label: "Today’s Horoscope", icon: "sun" },
  ],
  lifePath: [
    { href: "/numerology", label: "Numerology", description: "The rest of the name-and-date profile.", icon: "numbers" },
    { href: "/astrology/western-natal-chart", label: "Natal Chart", icon: "chart" },
    { href: "/astrology/horoscope", label: "Today’s Horoscope", icon: "sun" },
  ],
  moonPhase: [
    { href: "/astrology/horoscope", label: "Today’s Horoscope", description: "Sun-sign transits for the day.", icon: "sun" },
    { href: "/astrology/retrogrades-today", label: "Retrogrades Today", description: "Apparent backward motion.", icon: "retrograde" },
  ],
  retrogrades: [
    { href: "/astrology/horoscope", label: "Today’s Horoscope", icon: "sun" },
    { href: "/astrology/moon-phase", label: "Moon Phase", icon: "moon" },
  ],
  compatibility: [
    { href: "/love-calculator", label: "Love Calculator", description: "Names, not charts.", icon: "heart" },
    { href: "/astrology/synastry", label: "Synastry", description: "Two birth times.", icon: "connection" },
    { href: "/astrology/western-natal-chart", label: "Natal Chart", icon: "chart" },
  ],
  loveCalculator: [
    { href: "/astrology/compatibility", label: "Zodiac Compatibility", description: "Sun signs, not names.", icon: "heart" },
    { href: "/astrology/synastry", label: "Synastry", description: "Two charts compared.", icon: "connection" },
  ],
  synastry: [
    { href: "/astrology/compatibility", label: "Zodiac Compatibility", icon: "heart" },
    { href: "/astrology/western-natal-chart", label: "Natal Chart", icon: "chart" },
    { href: "/numerology", label: "Numerology", icon: "numbers" },
  ],
  dasha: [
    { href: "/astrology/birth-chart", label: "Vedic Birth Chart (Kundli)", icon: "vedic" },
    { href: "/astrology/navamsha-chart", label: "Navamsha", icon: "grid" },
  ],
  moonSign: [
    { href: "/astrology/horoscope", label: "Today’s Horoscope", icon: "sun" },
    { href: "/astrology/birth-chart", label: "Vedic Birth Chart (Kundli)", icon: "vedic" },
  ],
  sunSign: [
    { href: "/astrology/horoscope", label: "Today’s Horoscope", icon: "sun" },
    { href: "/astrology/western-natal-chart", label: "Natal Chart", icon: "chart" },
  ],
  ascendant: [
    { href: "/astrology/western-natal-chart", label: "Natal Chart", icon: "chart" },
    { href: "/astrology/birth-chart", label: "Vedic Birth Chart (Kundli)", icon: "vedic" },
  ],
};

const HREF_ICON: { match: string; icon: ExploreIconName }[] = [
  { match: "/love-calculator", icon: "heart" },
  { match: "/astrology/compatibility", icon: "heart" },
  { match: "/astrology/synastry", icon: "connection" },
  { match: "/astrology/moon-phase", icon: "moon" },
  { match: "/astrology/moon-sign-calculator", icon: "moon" },
  { match: "/astrology/sun-sign-calculator", icon: "sun" },
  { match: "/astrology/retrogrades-today", icon: "retrograde" },
  { match: "/numerology", icon: "numbers" },
  { match: "/panchang/choghadiya", icon: "clock" },
  { match: "/panchang/rahu-kaal", icon: "warning" },
  { match: "/panchang/abhijit-muhurta", icon: "sun" },
  { match: "/panchang", icon: "calendar" },
  { match: "/astrology/horoscope", icon: "sun" },
  { match: "/astrology/dasha", icon: "orbit" },
  { match: "/astrology/navamsha-chart", icon: "grid" },
  { match: "/astrology/birth-chart", icon: "vedic" },
  { match: "/astrology/western-natal-chart", icon: "chart" },
  { match: "/learn/choghadiya", icon: "clock" },
  { match: "/learn/panchang", icon: "calendar" },
  { match: "/learn/rahu-kala", icon: "warning" },
  { match: "/learn/tithi", icon: "moon" },
  { match: "/learn/yoga", icon: "calendar" },
  { match: "/learn/karana", icon: "calendar" },
  { match: "/learn/nakshatra", icon: "moon" },
  { match: "/learn/numerology", icon: "numbers" },
  { match: "/learn/life-path", icon: "numbers" },
  { match: "/learn/destiny-number", icon: "numbers" },
  { match: "/learn/soul-urge", icon: "numbers" },
  { match: "/learn/personal-year", icon: "numbers" },
  { match: "/learn/lo-shu-grid", icon: "grid" },
  { match: "/learn/pythagorean-vs-chaldean", icon: "numbers" },
  { match: "/learn/vimshottari-dasha", icon: "orbit" },
  { match: "/learn/synastry", icon: "connection" },
  { match: "/learn/ashta-koota", icon: "heart" },
  { match: "/learn/kundli", icon: "vedic" },
  { match: "/learn/how-to-read-a-vedic-chart", icon: "vedic" },
  { match: "/learn/lagna", icon: "vedic" },
  { match: "/learn/natal-chart", icon: "chart" },
  { match: "/learn/rising-sign", icon: "chart" },
  { match: "/learn/houses", icon: "chart" },
  { match: "/learn/aspects", icon: "connection" },
  { match: "/learn/grahas", icon: "orbit" },
  { match: "/learn/moon-sign", icon: "moon" },
  { match: "/learn/sidereal-vs-tropical", icon: "chart" },
  { match: "/learn", icon: "sparkle" },
];

export function iconForHref(href: string): ExploreIconName {
  const hit = HREF_ICON.find((item) => href === item.match || href.startsWith(`${item.match}/`));
  if (hit) return hit.icon;
  if (href.includes("ascendant")) return "chart";
  return "sparkle";
}

export function mergeExploreItems(
  links: Array<{ href: string; label: string; description?: string; icon?: ExploreIconName }>,
  page?: NextActionKey,
): ExploreItem[] {
  const extras = page ? NEXT_ACTIONS[page] : [];
  const seen = new Set<string>();
  const out: ExploreItem[] = [];
  for (const item of [...extras, ...links]) {
    if (seen.has(item.href)) continue;
    seen.add(item.href);
    out.push({
      href: item.href,
      label: item.label,
      description: item.description,
      icon: item.icon ?? iconForHref(item.href),
    });
  }
  return out;
}
