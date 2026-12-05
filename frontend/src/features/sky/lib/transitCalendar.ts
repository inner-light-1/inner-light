// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { SkyMoonPhaseEvent, SkyStationEvent } from "@/features/sky/lib/skyStationsCatalog";

export const TRANSIT_CALENDAR_YEARS = [2026, 2027, 2028] as const;

const PLANET_SORT = [
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
] as const;

/** Civil year of an ISO UTC stamp (UTC calendar, not local). */
export function utcYearFromIso(utc: string): number {
  const ms = Date.parse(utc);
  if (!Number.isFinite(ms)) {
    throw new Error(`Invalid utc: ${utc}`);
  }
  return new Date(ms).getUTCFullYear();
}

export function filterStationsByYear(
  stations: SkyStationEvent[],
  year: number,
): SkyStationEvent[] {
  return stations
    .filter((row) => utcYearFromIso(row.utc) === year)
    .sort((a, b) => Date.parse(a.utc) - Date.parse(b.utc));
}

export function filterMoonPhasesByYear(
  phases: SkyMoonPhaseEvent[],
  year: number,
): SkyMoonPhaseEvent[] {
  return phases
    .filter((row) => utcYearFromIso(row.utc) === year)
    .sort((a, b) => Date.parse(a.utc) - Date.parse(b.utc));
}

function planetSortKey(planet: string): number {
  const key = planet.trim().toLowerCase();
  const idx = PLANET_SORT.indexOf(key as (typeof PLANET_SORT)[number]);
  return idx >= 0 ? idx : PLANET_SORT.length;
}

/** Station rows for one year, grouped by planet in a stable display order. */
export function stationsByPlanetForYear(
  stations: SkyStationEvent[],
  year: number,
): { planet: string; rows: SkyStationEvent[] }[] {
  const yearRows = filterStationsByYear(stations, year);
  const byPlanet = new Map<string, SkyStationEvent[]>();
  for (const row of yearRows) {
    const key = row.planet.trim().toLowerCase();
    const list = byPlanet.get(key) ?? [];
    list.push(row);
    byPlanet.set(key, list);
  }
  return Array.from(byPlanet.entries())
    .sort(([a], [b]) => planetSortKey(a) - planetSortKey(b))
    .map(([planet, rows]) => ({ planet, rows }));
}

export function formatStationUtc(utc: string): string {
  const ms = Date.parse(utc);
  if (!Number.isFinite(ms)) return utc;
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  const h = String(d.getUTCHours()).padStart(2, "0");
  const min = String(d.getUTCMinutes()).padStart(2, "0");
  return `${y}-${m}-${day} ${h}:${min} UTC`;
}

export function stationEventLabel(event: string): string {
  if (event === "stations retrograde") return "Stations retrograde";
  if (event === "stations direct") return "Stations direct";
  return event;
}
