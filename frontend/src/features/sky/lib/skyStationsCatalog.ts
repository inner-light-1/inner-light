// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import fs from "node:fs";
import path from "node:path";
import { getContentRoot } from "@/shared/lib/contentRoot";

export type SkyStationEvent = {
  planet: string;
  event: "stations retrograde" | "stations direct" | string;
  utc: string;
  sign: string;
  degree: number;
  minute: number;
};

export type SkyMoonPhaseEvent = {
  phase: string;
  utc: string;
  moon: string;
};

export type SkyStationsFile = {
  note?: string;
  stations: SkyStationEvent[];
  moon_phases: SkyMoonPhaseEvent[];
};

const DATA_PATH = path.join(getContentRoot(), "data", "sky", "sky-events-2026-2028.json");
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MIN_REMAINING_DAYS = 90;

function parseUtcMs(utc: string): number {
  const ms = Date.parse(utc);
  if (!Number.isFinite(ms)) {
    throw new Error(`Invalid sky event utc: ${utc}`);
  }
  return ms;
}

export function loadSkyStationsCatalog(): SkyStationsFile {
  if (!fs.existsSync(DATA_PATH)) {
    throw new Error(`Missing sky events file: ${DATA_PATH}`);
  }
  const raw = JSON.parse(fs.readFileSync(DATA_PATH, "utf8")) as SkyStationsFile;
  if (!raw || !Array.isArray(raw.stations) || !Array.isArray(raw.moon_phases)) {
    throw new Error("sky-events-2026-2028.json must include stations and moon_phases arrays");
  }
  return raw;
}

export function titleCasePlanet(planet: string): string {
  const lower = planet.trim().toLowerCase();
  if (lower === "true node" || lower === "true_node") return "True Node";
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

function stationPlanetKey(planet: string): string {
  return planet.trim().toLowerCase().replace(/[\s-]+/g, " ");
}

/** True when the stations file lists at least one station for this planet. */
export function hasStationHistory(planet: string): boolean {
  const key = stationPlanetKey(planet);
  if (key === "true node") return false;
  return loadSkyStationsCatalog().stations.some((row) => stationPlanetKey(row.planet) === key);
}

/**
 * Retrograde status from the stations catalog only: after the latest station
 * at or before `atMs`, "stations retrograde" means retrograde and
 * "stations direct" means direct. Shared by Sky today, the Mercury banner,
 * and Retrogrades today.
 */
export function isPlanetRetrogradeAt(planet: string, atMs: number): boolean {
  const key = stationPlanetKey(planet);
  if (key === "true node" || !Number.isFinite(atMs)) return false;
  const events = loadSkyStationsCatalog()
    .stations.filter(
      (row) =>
        stationPlanetKey(row.planet) === key &&
        (row.event === "stations retrograde" || row.event === "stations direct"),
    )
    .sort((a, b) => parseUtcMs(a.utc) - parseUtcMs(b.utc));
  let retrograde = false;
  for (const row of events) {
    if (parseUtcMs(row.utc) > atMs) break;
    retrograde = row.event === "stations retrograde";
  }
  return retrograde;
}

/** Noon-UTC civil date, matching banner and daily horoscope sky panels. */
export function isPlanetRetrogradeOnUtcDate(planet: string, date: string): boolean {
  const at = Date.parse(`${date}T12:00:00.000Z`);
  if (!Number.isFinite(at)) return false;
  return isPlanetRetrogradeAt(planet, at);
}

export function nextMoonPhases(fromMs = Date.now(), limit = 8): SkyMoonPhaseEvent[] {
  return loadSkyStationsCatalog()
    .moon_phases.filter((row) => parseUtcMs(row.utc) > fromMs)
    .sort((a, b) => parseUtcMs(a.utc) - parseUtcMs(b.utc))
    .slice(0, limit);
}

export function nextStations(fromMs = Date.now(), limit = 10): SkyStationEvent[] {
  return loadSkyStationsCatalog()
    .stations.filter((row) => parseUtcMs(row.utc) > fromMs)
    .sort((a, b) => parseUtcMs(a.utc) - parseUtcMs(b.utc))
    .slice(0, limit);
}

/** Next stations-direct event for a planet name from the daily chart. */
export function nextDirectOn(planetName: string, fromMs = Date.now()): SkyStationEvent | null {
  const key = planetName.trim().toLowerCase().replace(/[\s-]+/g, " ");
  if (key === "true node") return null;
  const hit = loadSkyStationsCatalog()
    .stations.filter(
      (row) =>
        row.planet.toLowerCase() === key &&
        row.event === "stations direct" &&
        parseUtcMs(row.utc) > fromMs,
    )
    .sort((a, b) => parseUtcMs(a.utc) - parseUtcMs(b.utc))[0];
  return hit ?? null;
}

export function formatDegreeMinute(degree: number, minute: number): string {
  return `${degree}\u00B0 ${String(minute).padStart(2, "0")}`;
}

/**
 * Build fails when the latest station or moon phase is fewer than 90 days after today.
 */
export function assertSkyEventsCoverage(nowMs = Date.now()): void {
  const data = loadSkyStationsCatalog();
  const stamps = [
    ...data.stations.map((row) => parseUtcMs(row.utc)),
    ...data.moon_phases.map((row) => parseUtcMs(row.utc)),
  ];
  if (!stamps.length) {
    throw new Error("sky-events-2026-2028.json has no events");
  }
  const latest = Math.max(...stamps);
  const remainingDays = (latest - nowMs) / MS_PER_DAY;
  if (remainingDays < MIN_REMAINING_DAYS) {
    throw new Error(
      `Sky events coverage ends in ${remainingDays.toFixed(1)} days (need at least ${MIN_REMAINING_DAYS}). Update data/sky/sky-events-2026-2028.json.`,
    );
  }
}

export function skyEventsCatalogMtimeIso(): string | null {
  if (!fs.existsSync(DATA_PATH)) return null;
  return new Date(fs.statSync(DATA_PATH).mtimeMs).toISOString().slice(0, 10);
}
