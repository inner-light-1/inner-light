// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { AlmanacCity } from "@/shared/config/cities";
import { findAlmanacCityByPlace } from "@/shared/config/cities";

import { civilDateInZone } from "@/features/panchang/lib/civilTime";
import type { PanchangFormValue } from "@/features/panchang/components/PanchangForm";
import { shiftUtcDate } from "@/features/horoscope/dates";
import { parseIsoDateParam } from "@/shared/lib/isoDate";

/** Path segments for the two days adjacent to city-local today (horoscope-style). */
export const ALMANAC_DAY_SEGMENTS = ["yesterday", "tomorrow"] as const;
export type AlmanacDaySegment = (typeof ALMANAC_DAY_SEGMENTS)[number];

const DAY_SEGMENT_SET = new Set<string>(ALMANAC_DAY_SEGMENTS);

export function isAlmanacDaySegment(value: string): value is AlmanacDaySegment {
  return DAY_SEGMENT_SET.has(value);
}

export function cityAlmanacDate(city: AlmanacCity, at: Date = new Date()): string {
  return civilDateInZone(city.timezone, at);
}

/** Resolve yesterday/tomorrow relative to a city-local ISO date. */
export function dateForAlmanacDay(day: AlmanacDaySegment, today: string): string {
  if (day === "yesterday") return shiftUtcDate(today, -1);
  return shiftUtcDate(today, 1);
}

/** Same rules as `parseIsoDateParam`; returns undefined for the almanac call sites. */
export function parseAlmanacDateParam(raw: string | undefined): string | undefined {
  return parseIsoDateParam(raw) ?? undefined;
}

export function cityAlmanacBasePath(kind: "panchang" | "choghadiya", slug: string): string {
  return kind === "panchang" ? `/panchang/${slug}` : `/panchang/choghadiya/${slug}`;
}

/**
 * Undated URL is the "today" canonical.
 * Non-today days use ?date=YYYY-MM-DD (no /yesterday|/tomorrow path segments —
 * those legacy paths 301 here so Google consolidates on one indexable URL).
 */
export function cityAlmanacHref(basePath: string, date: string, today: string): string {
  if (date === today) return basePath;
  return `${basePath}?date=${date}`;
}

export function cityAlmanacFormValue(city: AlmanacCity, date: string): PanchangFormValue {
  return {
    date,
    city: city.name,
    country: city.country,
    latitude: city.latitude,
    longitude: city.longitude,
  };
}

/**
 * Link from a panchang result to choghadiya (or the reverse) for the same day.
 * Listed cities use the city slug URL; non-today days keep ?date=.
 */
export function pairedAlmanacHref(
  kind: "panchang" | "choghadiya",
  form: Pick<PanchangFormValue, "date" | "city" | "country">,
  today: string,
  citySlug?: string,
): string {
  if (citySlug) {
    return cityAlmanacHref(cityAlmanacBasePath(kind, citySlug), form.date, today);
  }
  const match = findAlmanacCityByPlace(form.city, form.country);
  if (match) {
    return cityAlmanacHref(cityAlmanacBasePath(kind, match.slug), form.date, cityAlmanacDate(match));
  }
  const params = new URLSearchParams();
  if (form.date) params.set("date", form.date);
  if (form.city) params.set("city", form.city);
  if (form.country) params.set("country", form.country);
  const query = params.toString();
  const base = kind === "panchang" ? "/panchang" : "/panchang/choghadiya";
  return query ? `${base}?${query}` : base;
}

/** Stay on city URLs. Switching to another listed city updates the slug; today omits ?date=. */
export function cityAlmanacFormHref(
  kind: "panchang" | "choghadiya",
  currentSlug: string,
  form: Pick<PanchangFormValue, "date" | "city" | "country">,
  today: string,
): string {
  const match = findAlmanacCityByPlace(form.city, form.country);
  const slug = match?.slug ?? currentSlug;
  const todayIso = match ? cityAlmanacDate(match) : today;
  return cityAlmanacHref(cityAlmanacBasePath(kind, slug), form.date, todayIso);
}

export function resolveCityAlmanacDate(
  city: AlmanacCity,
  dateParam: string | undefined,
  at: Date = new Date(),
): { today: string; date: string; isToday: boolean; parsed: string | undefined } {
  const today = cityAlmanacDate(city, at);
  const parsed = parseAlmanacDateParam(dateParam);
  const date = parsed ?? today;
  return { today, date, isToday: date === today, parsed };
}
