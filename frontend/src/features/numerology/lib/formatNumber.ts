// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

const MASTERS = new Set([11, 22, 33]);

export function reduceToDigit(value: number): number {
  let current = Math.abs(value);
  while (current > 9) {
    current = String(current)
      .split("")
      .reduce((sum, digit) => sum + Number(digit), 0);
  }
  return current;
}

export function formatMaster(value: number): string {
  if (MASTERS.has(value)) return `${value} / ${reduceToDigit(value)}`;
  return String(value);
}

export function isMasterNumber(value: number): boolean {
  return MASTERS.has(value);
}

export function birthDayWorkedExample(isoDate: string): string {
  const day = Number(isoDate.split("-")[2]);
  if (!Number.isFinite(day) || day < 1) return "";
  if (day <= 9) return String(day);
  const tens = Math.floor(day / 10);
  const ones = day % 10;
  const sum = tens + ones;
  if (sum <= 9 || MASTERS.has(sum)) return `${day} → ${tens} + ${ones} = ${sum}`;
  return `${day} → ${tens} + ${ones} = ${sum} → ${reduceToDigit(sum)}`;
}

export function weekdayUtc(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return "";
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    weekday: "long",
    timeZone: "UTC",
  });
}
