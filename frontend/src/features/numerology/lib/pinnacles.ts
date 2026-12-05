// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { PinnaclePeriod } from "@/shared/api/types";

export const PINNACLE_LABELS = ["First", "Second", "Third", "Fourth"] as const;
export const PINNACLE_PHASES = ["Foundation", "Ascent", "Maturation", "Culmination"] as const;

export function ageOnIsoDate(birthDate: string, onDate: string): number {
  const [birthYear, birthMonth, birthDay] = birthDate.split("-").map(Number);
  const [onYear, onMonth, onDay] = onDate.split("-").map(Number);
  let age = onYear - birthYear;
  if (onMonth < birthMonth || (onMonth === birthMonth && onDay < birthDay)) {
    age -= 1;
  }
  return Math.max(0, age);
}

export function formatPinnacleAges(period: PinnaclePeriod): string {
  if (period.end_age == null) {
    return `${period.start_age} onward`;
  }
  return `${period.start_age}–${period.end_age}`;
}

export function pinnacleContainsAge(period: PinnaclePeriod, age: number): boolean {
  if (age < period.start_age) return false;
  if (period.end_age == null) return true;
  return age <= period.end_age;
}

/** Inclusive year counts for closed periods; open last period matches the longest closed span. */
export function pinnacleBarFractions(pinnacles: PinnaclePeriod[]): number[] {
  const closed = pinnacles.map((period) =>
    period.end_age == null ? null : period.end_age - period.start_age + 1,
  );
  const known = closed.filter((years): years is number => years != null);
  const remainder = known.length ? Math.max(...known) : 9;
  return closed.map((years) => years ?? remainder);
}
