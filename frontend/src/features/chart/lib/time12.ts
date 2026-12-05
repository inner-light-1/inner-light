// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export type DayPeriod = "AM" | "PM";

export type Time12 = {
  hour: number;
  minute: number;
  second: number;
  period: DayPeriod;
};

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Parse a typed 12-hour clock hour (`1`–`12`). */
export function parseHour12(text: string): number | null {
  const trimmed = text.trim();
  if (!/^\d{1,2}$/.test(trimmed)) return null;
  const hour = Number(trimmed);
  if (hour < 1 || hour > 12) return null;
  return hour;
}

/** Parse a typed minute (`0`–`59`). */
export function parseMinute(text: string): number | null {
  const trimmed = text.trim();
  if (!/^\d{1,2}$/.test(trimmed)) return null;
  const minute = Number(trimmed);
  if (minute < 0 || minute > 59) return null;
  return minute;
}

export function formatMinute(minute: number): string {
  return pad(minute);
}

/** Convert 12-hour clock parts to `HH:MM:SS` (24-hour) for the API. */
export function to24Hour(parts: Time12): string {
  const { hour, minute, second, period } = parts;
  if (hour < 1 || hour > 12) {
    throw new RangeError(`hour must be 1–12, got ${hour}`);
  }
  if (minute < 0 || minute > 59) {
    throw new RangeError(`minute must be 0–59, got ${minute}`);
  }
  if (second < 0 || second > 59) {
    throw new RangeError(`second must be 0–59, got ${second}`);
  }
  const hour24 = period === "AM" ? (hour === 12 ? 0 : hour) : hour === 12 ? 12 : hour + 12;
  return `${pad(hour24)}:${pad(minute)}:${pad(second)}`;
}

/** Parse `HH:MM` or `HH:MM:SS` (24-hour) into 12-hour parts. */
export function parse24Hour(value: string): Time12 | null {
  const match = value.trim().match(/^([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/);
  if (!match) return null;
  const hour24 = Number(match[1]);
  const minute = Number(match[2]);
  const second = Number(match[3] ?? 0);
  const period: DayPeriod = hour24 < 12 ? "AM" : "PM";
  const hour = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return { hour, minute, second, period };
}
