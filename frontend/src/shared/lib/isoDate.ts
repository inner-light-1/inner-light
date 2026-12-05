// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * A real UTC calendar date in YYYY-MM-DD, or null.
 * Rejects non-ISO shapes ("2026-9-19", "tomorrow") and impossible days ("2026-02-30").
 */
export function parseIsoDateParam(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const match = raw.match(ISO_DATE);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const iso = new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);
  return iso === raw ? raw : null;
}
