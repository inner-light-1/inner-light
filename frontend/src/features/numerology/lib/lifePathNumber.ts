// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Pure Pythagorean digit reduction and Life Path number.
 * Mirrors inner-light-api `reduce_number` / `life_path_number` (masters 11, 22, 33 kept).
 * Safe for browser use: no I/O.
 */

const MASTER = new Set([11, 22, 33]);

/** Repeatedly sum digits. Master numbers 11/22/33 stop when `keepMaster`. */
export function reduceNumber(n: number, keepMaster = true): number {
  let value = Math.abs(Math.trunc(n));
  while (value > 9) {
    if (keepMaster && MASTER.has(value)) return value;
    value = String(value)
      .split("")
      .reduce((sum, digit) => sum + Number(digit), 0);
  }
  return value;
}

/** Life Path from calendar month, day, and year (Pythagorean, masters kept). */
export function lifePathNumber(month: number, day: number, year: number): number {
  return reduceNumber(reduceNumber(month) + reduceNumber(day) + reduceNumber(year));
}

/** Parse `YYYY-MM-DD` and return the Life Path, or null if the date is invalid. */
export function lifePathFromIsoDate(iso: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!year || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }
  return lifePathNumber(month, day, year);
}
