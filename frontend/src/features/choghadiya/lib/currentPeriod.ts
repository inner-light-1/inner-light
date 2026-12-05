// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ChoghadiyaPeriod } from "@/shared/api/types";

import { durationMinutes, minutesSinceMidnight } from "@/features/panchang/lib/civilTime";

export function localCivilDate(at = new Date()): string {
  const year = at.getFullYear();
  const month = String(at.getMonth() + 1).padStart(2, "0");
  const day = String(at.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function localMinutes(at = new Date()): number {
  return at.getHours() * 60 + at.getMinutes() + at.getSeconds() / 60;
}

export function isCurrentDate(isoDate: string, at = new Date()): boolean {
  return isoDate === localCivilDate(at);
}

export function inCivilWindow(nowMin: number, start: string, end: string): boolean {
  const from = minutesSinceMidnight(start);
  const to = minutesSinceMidnight(end);
  if (from == null || to == null) return false;
  if (to > from) return nowMin >= from && nowMin < to;
  return nowMin >= from || nowMin < to;
}

export function periodKey(period: ChoghadiyaPeriod): string {
  return `${period.session}-${period.start}`;
}

export function currentPeriod(
  periods: ChoghadiyaPeriod[],
  at = new Date(),
): ChoghadiyaPeriod | null {
  const now = localMinutes(at);
  return periods.find((period) => inCivilWindow(now, period.start, period.end)) ?? null;
}

export function currentPeriodKey(periods: ChoghadiyaPeriod[], at = new Date()): string | null {
  const hit = currentPeriod(periods, at);
  return hit ? periodKey(hit) : null;
}

/** 0–100 position along the day-then-night sequence, or null when now is outside it. */
export function nowOnRibbonPercent(periods: ChoghadiyaPeriod[], at = new Date()): number | null {
  const now = localMinutes(at);
  const total = periods.reduce((sum, period) => sum + durationMinutes(period.start, period.end), 0);
  if (total <= 0) return null;
  let elapsed = 0;
  for (const period of periods) {
    const span = durationMinutes(period.start, period.end);
    if (inCivilWindow(now, period.start, period.end)) {
      const from = minutesSinceMidnight(period.start);
      if (from == null) return (elapsed / total) * 100;
      const into = now >= from ? now - from : 24 * 60 - from + now;
      return ((elapsed + Math.min(into, span)) / total) * 100;
    }
    elapsed += span;
  }
  return null;
}
