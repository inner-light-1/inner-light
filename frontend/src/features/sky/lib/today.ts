// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { PlaceInput } from "@/shared/api/types";

/**
 * Neutral geodetic origin for day-based sky snapshots (horoscope, moon phase,
 * retrogrades, and the public “today” table). Coordinates only — never a city
 * name, and never shown as a place in the UI.
 */
export const REFERENCE_SKY_PLACE = {
  latitude: 0,
  longitude: 0,
} as const satisfies PlaceInput;

export const REFERENCE_SKY_TIME = "12:00:00";

export function todayUtcDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Civil date in Asia/Kolkata — default for panchang/choghadiya form “today”. */
export function todayInKolkata(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function formatSkyDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Compact civil date for document titles (e.g. "27 Sep 2026"). */
export function formatSkyDateShort(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return `${day} ${SHORT_MONTHS[month - 1]} ${year}`;
}
