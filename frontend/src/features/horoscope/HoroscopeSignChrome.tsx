// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { usePathname } from "next/navigation";

import {
  isHoroscopePeriod,
  type HoroscopePeriod,
} from "@/features/horoscope/dates";
import { PeriodNav, SignSwitcher } from "@/features/horoscope/HoroscopeNav";
import type { TropicalSignSlug } from "@/features/daily/signSlugs";

function periodFromPath(pathname: string, sign: string): HoroscopePeriod {
  const prefix = `/astrology/horoscope/${sign}`;
  if (pathname === prefix) return "today";
  const rest = pathname.slice(prefix.length + 1);
  if (isHoroscopePeriod(rest)) return rest;
  return "today";
}

/** Persistent sign strip + period tabs for soft navigation. */
export function HoroscopeSignChrome({ slug }: { slug: TropicalSignSlug }) {
  const pathname = usePathname();
  const period = periodFromPath(pathname, slug);
  return (
    <>
      <SignSwitcher slug={slug} section={period} />
      <PeriodNav slug={slug} current={period} />
    </>
  );
}
