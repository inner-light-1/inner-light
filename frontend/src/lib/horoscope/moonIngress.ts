// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { shiftIsoDate } from "@/features/panchang/lib/civilTime";
import type { MoonSignChange } from "@/lib/horoscope/compose";
import { signSlugFromLongitude } from "@/lib/horoscope/signSlug";
import type { HoroscopeSignSlug } from "@/lib/horoscope/types";

export type MoonLongitudeAt = (isoUtc: string) => Promise<number>;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function utcIsoFromParts(date: string, hour: number, minute: number, second = 0): string {
  return `${date}T${pad2(hour)}:${pad2(minute)}:${pad2(second)}.000Z`;
}

function minutesToClock(totalMinutes: number): { hour: number; minute: number } {
  const clamped = Math.max(0, Math.min(24 * 60 - 1, totalMinutes));
  return { hour: Math.floor(clamped / 60), minute: clamped % 60 };
}

/**
 * Thin wrapper around the existing positions engine: find the Moon sign change
 * on a UTC civil date by sampling longitudes at day edges and binary-searching
 * the ingress minute. Returns null when the Moon stays in one sign all day.
 */
export async function findMoonSignChangeOnUtcDate(
  date: string,
  moonLongitudeAt: MoonLongitudeAt,
): Promise<MoonSignChange | null> {
  const dayStart = utcIsoFromParts(date, 0, 0, 0);
  const nextDate = shiftIsoDate(date, 1);
  const dayEnd = utcIsoFromParts(nextDate, 0, 0, 0);

  const startLon = await moonLongitudeAt(dayStart);
  const endLon = await moonLongitudeAt(dayEnd);
  const startSign = signSlugFromLongitude(startLon);
  const endSign = signSlugFromLongitude(endLon);
  if (startSign === endSign) return null;

  let low = 0;
  let high = 24 * 60;
  let intoSign: HoroscopeSignSlug = endSign;
  let atMinute = high;

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    const clock = minutesToClock(mid);
    const iso = utcIsoFromParts(date, clock.hour, clock.minute, 0);
    const lon = await moonLongitudeAt(iso);
    const sign = signSlugFromLongitude(lon);
    if (sign === startSign) {
      low = mid + 1;
    } else {
      intoSign = sign;
      atMinute = mid;
      high = mid;
    }
  }

  const clock = minutesToClock(atMinute);
  return {
    intoSign,
    atUtc: utcIsoFromParts(date, clock.hour, clock.minute, 0),
  };
}
