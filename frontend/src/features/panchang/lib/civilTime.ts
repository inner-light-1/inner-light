// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export type CivilClock = {
  hour24: number;
  minute: number;
  second: number;
};

const CLOCK_RE =
  /^([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?$/i;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Parse a civil clock from the panchang API (`HH:MM[:SS]` with optional offset). */
export function parseCivilClock(value: string): CivilClock | null {
  const text = value.trim();
  if (!text) return null;
  if (/^24:00(?::00(?:\.0+)?)?(?:Z|[+-]\d{2}:\d{2})?$/i.test(text)) {
    return { hour24: 0, minute: 0, second: 0 };
  }
  const match = text.match(CLOCK_RE);
  if (!match) return null;
  return {
    hour24: Number(match[1]),
    minute: Number(match[2]),
    second: Number(match[3] ?? 0),
  };
}

export function minutesSinceMidnight(value: string): number | null {
  const clock = parseCivilClock(value);
  if (!clock) return null;
  return clock.hour24 * 60 + clock.minute + clock.second / 60;
}

/** 12-hour clock for display. Seconds are shown only when they are non-zero. */
export function formatCivilClock(value: string): string {
  const clock = parseCivilClock(value);
  if (!clock) return value;
  const period = clock.hour24 < 12 ? "AM" : "PM";
  const hour = clock.hour24 % 12 === 0 ? 12 : clock.hour24 % 12;
  const minute = pad(clock.minute);
  const time =
    clock.second === 0
      ? `${hour}:${minute}`
      : `${hour}:${minute}:${pad(clock.second)}`;
  return `${time} ${period}`;
}

export function formatTimeWindow(start: string, end: string): string {
  return `${formatCivilClock(start)} – ${formatCivilClock(end)}`;
}

/** Length of a civil window in minutes. Windows that wrap midnight span into the next day. */
export function durationMinutes(start: string, end: string): number {
  const from = minutesSinceMidnight(start);
  const to = minutesSinceMidnight(end);
  if (from == null || to == null) return 1;
  const day = 24 * 60;
  const span = to > from ? to - from : day - from + to;
  return span > 0 ? span : 1;
}

export function shiftIsoDate(iso: string, days: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return next.toISOString().slice(0, 10);
}

export function formatIsoDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function civilDateInZone(timeZone: string, at: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at);
}

export function clockInZone(timeZone: string, at: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(at);
}

export type BarSegment = {
  startPct: number;
  widthPct: number;
};

/** Place a start/end civil clock on a midnight-to-midnight bar. Windows that wrap midnight become two segments. */
export function windowSegments(start: string, end: string): BarSegment[] {
  const from = minutesSinceMidnight(start);
  const to = minutesSinceMidnight(end);
  if (from == null || to == null) return [];
  const day = 24 * 60;
  if (to > from) {
    return [{ startPct: (from / day) * 100, widthPct: ((to - from) / day) * 100 }];
  }
  if (to === from) return [];
  return [
    { startPct: (from / day) * 100, widthPct: ((day - from) / day) * 100 },
    { startPct: 0, widthPct: (to / day) * 100 },
  ];
}

export function nowBarPercent(timeZone: string, at: Date = new Date()): number {
  const clock = clockInZone(timeZone, at);
  const minutes = minutesSinceMidnight(`${clock}:00`);
  if (minutes == null) return 0;
  return (minutes / (24 * 60)) * 100;
}
