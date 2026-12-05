// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { dateForPeriod } from "@/features/horoscope/dates";
import { formatSkyDate, formatSkyDateShort, todayUtcDate } from "@/features/sky/lib/today";
import { fitTitle } from "@/lib/seo/fitTitle";

type DayPeriod = "yesterday" | "today" | "tomorrow";

/** Possessive day word driven by the same period that selects the reading. */
export function dayPeriodPossessive(period: DayPeriod): string {
  if (period === "yesterday") return "yesterday's";
  if (period === "tomorrow") return "tomorrow's";
  return "today's";
}

export function dayHoroscopeDescription(
  signName: string,
  dateLabel: string,
  period: DayPeriod,
): string {
  return `${signName}'s horoscope for ${dateLabel}: love, career, money, and wellbeing, based on ${dayPeriodPossessive(period)} planetary positions.`;
}

export function dayHoroscopeTitle(signName: string, isoDate: string): string {
  return fitTitle(`${signName} Horoscope · ${formatSkyDateShort(isoDate)}`);
}

/** Shared title + description for yesterday / today / tomorrow readings. */
export function dayHoroscopeMeta(
  signName: string,
  period: DayPeriod,
  today = todayUtcDate(),
): { title: { absolute: string }; description: string; iso: string; dateLabel: string } {
  const iso = dateForPeriod(period, today);
  const dateLabel = formatSkyDate(iso);
  return {
    title: { absolute: dayHoroscopeTitle(signName, iso) },
    description: dayHoroscopeDescription(signName, dateLabel, period),
    iso,
    dateLabel,
  };
}
