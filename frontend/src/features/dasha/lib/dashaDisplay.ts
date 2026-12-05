// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { DashaPeriod, GrahaPosition } from "@/shared/api/types";

export type PeriodStatus = "passed" | "current" | "upcoming";

export type Ymd = {
  years: number;
  months: number;
  days: number;
};

export function periodStatus(period: DashaPeriod, at = new Date()): PeriodStatus {
  const start = new Date(period.start);
  const end = new Date(period.end);
  if (at < start) return "upcoming";
  if (at >= end) return "passed";
  return "current";
}

export function elapsedPercent(period: DashaPeriod, at = new Date()): number {
  const start = new Date(period.start).getTime();
  const end = new Date(period.end).getTime();
  if (!(end > start)) return 0;
  return Math.min(100, Math.max(0, ((at.getTime() - start) / (end - start)) * 100));
}

export function calendarDiff(start: Date, end: Date): Ymd {
  const a = new Date(start.getTime());
  const b = new Date(end.getTime());
  let years = b.getUTCFullYear() - a.getUTCFullYear();
  let months = b.getUTCMonth() - a.getUTCMonth();
  let days = b.getUTCDate() - a.getUTCDate();
  if (days < 0) {
    months -= 1;
    const previousMonth = new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 0));
    days += previousMonth.getUTCDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  if (years < 0) return { years: 0, months: 0, days: 0 };
  return { years, months, days };
}

export function formatYmd(span: Ymd): string {
  const parts: string[] = [];
  if (span.years) parts.push(`${span.years}y`);
  if (span.months) parts.push(`${span.months}m`);
  if (span.days || parts.length === 0) parts.push(`${span.days}d`);
  return parts.join(" ");
}

export function formatPeriodSpan(period: DashaPeriod): string {
  const rounded = Math.round(period.duration_years);
  if (Math.abs(period.duration_years - rounded) < 0.02 && rounded >= 1) {
    return `${rounded} ${rounded === 1 ? "year" : "years"}`;
  }
  return formatYmd(calendarDiff(new Date(period.start), new Date(period.end)));
}

export function formatDashaDay(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function parseBirthInstant(date: string, time: string): Date | null {
  if (!date || !time) return null;
  const clock = time.length === 5 ? `${time}:00` : time;
  const parsed = new Date(`${date}T${clock}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function birthBalance(first: DashaPeriod, birth: Date): { remaining: Ymd; elapsed: Ymd } | null {
  const start = new Date(first.start);
  const end = new Date(first.end);
  if (birth < start || birth >= end) return null;
  return {
    remaining: calendarDiff(birth, end),
    elapsed: calendarDiff(start, birth),
  };
}

export function grahaForLord(grahas: GrahaPosition[] | undefined, lord: string): GrahaPosition | undefined {
  return grahas?.find((graha) => graha.name.toLowerCase() === lord.toLowerCase());
}

export function dignityLabel(dignity: GrahaPosition["dignity"]): string | null {
  if (dignity === "exalted") return "Exalted";
  if (dignity === "debilitated") return "Debilitated";
  if (dignity === "own_sign") return "Own sign";
  return null;
}

export function chronologicalAge(birth: Date, at = new Date()): Ymd {
  return calendarDiff(birth, at);
}

export function formatWholeDays(startIso: string, endIso: string): string {
  const days = Math.max(
    1,
    Math.round((new Date(endIso).getTime() - new Date(startIso).getTime()) / 86_400_000),
  );
  return `${days} ${days === 1 ? "day" : "days"}`;
}
