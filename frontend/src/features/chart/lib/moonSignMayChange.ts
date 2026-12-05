// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Unknown-time charts use local midnight. The Moon moves ~13°/day, so when
 * remaining degrees in the sign are within that window the Moon may change
 * signs later on the civil birth date.
 */
const MOON_DAILY_MOTION_DEG = 14;

export function moonSignMayChangeThatDay(degreeInSign: number | null | undefined): boolean {
  if (degreeInSign == null || !Number.isFinite(degreeInSign)) return false;
  const wrapped = ((degreeInSign % 30) + 30) % 30;
  return 30 - wrapped <= MOON_DAILY_MOTION_DEG;
}
