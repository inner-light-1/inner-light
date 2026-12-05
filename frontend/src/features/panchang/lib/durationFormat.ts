// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/** Format a minute span as "H h M min", rolling 60 minutes into the next hour. */
export function formatMinutesAsHours(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes < 0) return "0 h 0 min";
  const total = Math.round(minutes);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${h} h ${m} min`;
}

/** Repair labels like "1 h 60 min" into "2 h 0 min". */
export function normalizeDurationLabel(label: string): string {
  return label.replace(/(\d+)\s*h\s+(\d+)\s*min/g, (_all, hRaw, mRaw) => {
    let h = Number(hRaw);
    let m = Number(mRaw);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return `${hRaw} h ${mRaw} min`;
    if (m >= 60) {
      h += Math.floor(m / 60);
      m = m % 60;
    }
    return `${h} h ${m} min`;
  });
}
