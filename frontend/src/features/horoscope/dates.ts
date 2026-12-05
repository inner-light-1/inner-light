// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { todayUtcDate } from "@/features/sky/lib/today";

export type HoroscopePeriod = "yesterday" | "today" | "tomorrow" | "weekly" | "monthly";

export type HoroscopeGuide = "personality" | "friendship" | "lifestyle" | "spirituality" | "dates";

export type HoroscopeSection = HoroscopePeriod | HoroscopeGuide;

export const HOROSCOPE_PERIODS: HoroscopePeriod[] = [
  "yesterday",
  "today",
  "tomorrow",
  "weekly",
  "monthly",
];

export const HOROSCOPE_GUIDES: HoroscopeGuide[] = [
  "personality",
  "friendship",
  "lifestyle",
  "spirituality",
  "dates",
];

export const HOROSCOPE_SECTIONS: HoroscopeSection[] = [...HOROSCOPE_PERIODS, ...HOROSCOPE_GUIDES];

const PERIOD_SET = new Set<string>(HOROSCOPE_PERIODS);
const GUIDE_SET = new Set<string>(HOROSCOPE_GUIDES);
const SECTION_SET = new Set<string>(HOROSCOPE_SECTIONS);

export function isHoroscopePeriod(value: string): value is HoroscopePeriod {
  return PERIOD_SET.has(value);
}

export function isHoroscopeGuide(value: string): value is HoroscopeGuide {
  return GUIDE_SET.has(value);
}

export function isHoroscopeSection(value: string): value is HoroscopeSection {
  return SECTION_SET.has(value);
}

export function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, (month ?? 1) - 1, day ?? 1));
}

export { parseIsoDateParam as parseUtcDateParam } from "@/shared/lib/isoDate";

export function shiftUtcDate(iso: string, days: number): string {
  const dt = parseIsoDate(iso);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function dateForPeriod(period: "yesterday" | "today" | "tomorrow", today = todayUtcDate()): string {
  if (period === "yesterday") return shiftUtcDate(today, -1);
  if (period === "tomorrow") return shiftUtcDate(today, 1);
  return today;
}

/** Monday–Sunday UTC week that contains `today`. */
export function utcWeekDates(today = todayUtcDate()): string[] {
  const dt = parseIsoDate(today);
  const dow = dt.getUTCDay();
  const mondayOffset = dow === 0 ? -6 : 1 - dow;
  return Array.from({ length: 7 }, (_, index) => shiftUtcDate(today, mondayOffset + index));
}

export function utcWeekLabel(today = todayUtcDate()): string {
  const days = utcWeekDates(today);
  return `${formatShort(days[0])} – ${formatShort(days[6])}`;
}

/** Sparse sample of the UTC calendar month, plus `today` if missing. */
export function utcMonthSampleDates(today = todayUtcDate()): string[] {
  const [year, month] = today.split("-").map(Number);
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const days = [1, 5, 10, 15, 20, 25, last].filter((day) => day >= 1 && day <= last);
  const unique = Array.from(new Set(days));
  const iso = unique.map(
    (day) => `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
  );
  if (!iso.includes(today)) iso.push(today);
  return iso.sort();
}

export function utcMonthKey(today = todayUtcDate()): string {
  return today.slice(0, 7);
}

export function utcMonthLabel(today = todayUtcDate()): string {
  const dt = parseIsoDate(`${utcMonthKey(today)}-01`);
  return dt.toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
}

/** Visible Updated line. en-US so horoscope pages match the primary locale. */
export function formatUpdatedLabel(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatShort(iso: string): string {
  const dt = parseIsoDate(iso);
  return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
}

export type TimeFrame = "yesterday" | "today" | "tomorrow" | "this week" | "this month";

export function frameForPeriod(period: HoroscopePeriod): TimeFrame {
  if (period === "weekly") return "this week";
  if (period === "monthly") return "this month";
  if (period === "yesterday") return "yesterday";
  if (period === "tomorrow") return "tomorrow";
  return "today";
}
