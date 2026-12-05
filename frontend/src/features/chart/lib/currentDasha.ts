// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { DashaPeriod, DashaTimeline } from "@/shared/api/types";

function inRange(period: DashaPeriod, at: Date): boolean {
  const start = new Date(period.start);
  const end = new Date(period.end);
  return start <= at && at < end;
}

export type CurrentDasha = {
  mahadasha: DashaPeriod;
  antardasha: DashaPeriod | null;
  pratyantardasha: DashaPeriod | null;
};

export function findCurrentDasha(timeline: DashaTimeline, at = new Date()): CurrentDasha | null {
  const mahadasha = timeline.periods.find((period) => inRange(period, at));
  if (!mahadasha) return null;
  const antardasha = (mahadasha.antardasha ?? []).find((period) => inRange(period, at)) ?? null;
  const pratyantardasha =
    (antardasha?.pratyantardasha ?? []).find((period) => inRange(period, at)) ?? null;
  return { mahadasha, antardasha, pratyantardasha };
}

export function formatDashaRange(start: string, end: string): string {
  const fmt = new Intl.DateTimeFormat(undefined, { month: "short", year: "numeric" });
  return `${fmt.format(new Date(start))} – ${fmt.format(new Date(end))}`;
}
