// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { TropicalSignSlug } from "@/features/daily/signSlugs";
import type { HoroscopePeriod, HoroscopeSection } from "@/features/horoscope/dates";

export function horoscopePath(sign: TropicalSignSlug, section?: HoroscopeSection): string {
  const base = `/astrology/horoscope/${sign}`;
  if (!section || section === "today") return base;
  // Yesterday/tomorrow segments 301 to the bare sign URL — internal links skip the hop.
  if (section === "yesterday" || section === "tomorrow") return base;
  return `${base}/${section}`;
}

export const PERIOD_NAV: { section: HoroscopePeriod; label: string }[] = [
  { section: "yesterday", label: "Yesterday" },
  { section: "today", label: "Today" },
  { section: "tomorrow", label: "Tomorrow" },
  { section: "weekly", label: "Weekly" },
  { section: "monthly", label: "Monthly" },
];

export function signProfilePath(sign: TropicalSignSlug): string {
  return `/astrology/signs/${sign}`;
}

export const GUIDE_NAV: { href: (sign: TropicalSignSlug) => string; label: string }[] = [
  { href: (sign) => signProfilePath(sign), label: "Sign profile" },
  { href: () => "/astrology/compatibility", label: "Compatibility" },
];
