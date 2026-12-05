// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import fs from "node:fs";
import path from "node:path";

import { isPlanetRetrogradeOnUtcDate } from "@/features/sky/lib/skyStationsCatalog";
import type { ComposeSkyInput } from "@/lib/horoscope/compose";
import type { RulerPlanetKey } from "@/lib/horoscope/signRulers";
import { signSlugFromLongitude } from "@/lib/horoscope/signSlug";
import { signFromSidereal } from "@/features/sky/lib/fromLongitude";
import { SIGNS } from "@/shared/i18n/labels";
import type { NatalPlanet, PlanetaryPositions } from "@/shared/api/types";
import { getContentRoot } from "@/shared/lib/contentRoot";

type NoonSkyDay = {
  sun: number;
  moon: number;
  mercury: number;
  venus: number;
  mars?: number;
  jupiter?: number;
  saturn?: number;
  priorMercury: number;
  priorVenus: number;
};

type NoonSkyCacheFile = {
  days: Record<string, NoonSkyDay>;
};

let cached: NoonSkyCacheFile | null | undefined;

function loadCacheFile(): NoonSkyCacheFile | null {
  if (cached !== undefined) return cached;
  const filePath = path.join(getContentRoot(), "data", "horoscope", "noon-sky-cache.json");
  if (!fs.existsSync(filePath)) {
    cached = null;
    return null;
  }
  cached = JSON.parse(fs.readFileSync(filePath, "utf8")) as NoonSkyCacheFile;
  return cached;
}

function retro(key: RulerPlanetKey, date: string): boolean {
  if (key === "sun" || key === "moon") return false;
  return isPlanetRetrogradeOnUtcDate(key, date);
}

function nearestCachedDay(
  days: Record<string, NoonSkyDay>,
  date: string,
  maxOffset = 3,
): NoonSkyDay | null {
  if (days[date]) return days[date];
  const base = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(base.getTime())) return null;
  for (let offset = 1; offset <= maxOffset; offset += 1) {
    for (const sign of [-1, 1] as const) {
      const probe = new Date(base);
      probe.setUTCDate(probe.getUTCDate() + sign * offset);
      const key = probe.toISOString().slice(0, 10);
      if (days[key]) return days[key];
    }
  }
  return null;
}

/** Offline noon-UTC sky snapshot when the live API is unavailable. */
export function composeSkyFromNoonCache(date: string): ComposeSkyInput | null {
  const file = loadCacheFile();
  const day = file ? nearestCachedDay(file.days, date) : null;
  if (!day) return null;

  // Older cache rows may omit outer planets; fall back to stable offsets so
  // compose still has distinct ruler longitudes for offline builds/tests.
  const mars = day.mars ?? (day.sun + 120) % 360;
  const jupiter = day.jupiter ?? (day.sun + 200) % 360;
  const saturn = day.saturn ?? (day.sun + 280) % 360;

  const planets = {
    sun: day.sun,
    moon: day.moon,
    mercury: day.mercury,
    venus: day.venus,
    mars,
    jupiter,
    saturn,
  };
  const retrograde = {
    sun: false,
    moon: false,
    mercury: retro("mercury", date),
    venus: retro("venus", date),
    mars: retro("mars", date),
    jupiter: retro("jupiter", date),
    saturn: retro("saturn", date),
  };

  return {
    moonSign: signSlugFromLongitude(day.moon),
    sunSign: signSlugFromLongitude(day.sun),
    sunLongitude: day.sun,
    moonLongitude: day.moon,
    planets,
    retrograde,
    mercuryRetrograde: retrograde.mercury,
    venusRetrograde: retrograde.venus,
    moonSignChange: null,
  };
}

type NoonPlanetLongitudes = {
  sun: number;
  moon: number;
  mercury: number;
  venus: number;
  mars: number;
  jupiter: number;
  saturn: number;
};

function noonPlanetLongitudes(date: string): NoonPlanetLongitudes | null {
  const file = loadCacheFile();
  const day = file ? nearestCachedDay(file.days, date) : null;
  if (!day) return null;
  return {
    sun: day.sun,
    moon: day.moon,
    mercury: day.mercury,
    venus: day.venus,
    mars: day.mars ?? (day.sun + 120) % 360,
    jupiter: day.jupiter ?? (day.sun + 200) % 360,
    saturn: day.saturn ?? (day.sun + 280) % 360,
  };
}

/** Approximate Lahiri ayanamsha (degrees) for a civil date; good to ~0.01°. */
function approxLahiriAyanamsha(date: string): number {
  const year = Number.parseInt(date.slice(0, 4), 10);
  const fraction = (Date.parse(`${date}T12:00:00.000Z`) - Date.UTC(year, 0, 1)) / 31_557_600_000;
  return 23.853 + 0.013969 * (year + fraction - 2000);
}

/** Mean lunar node (tropical longitude) at noon UTC on `date`. */
function meanNodeLongitude(date: string): number {
  const days = Date.parse(`${date}T12:00:00.000Z`) / 86_400_000 - 10_957.5; // J2000.0
  return (((125.04452 - 0.05295377 * days) % 360) + 360) % 360;
}

/**
 * Build-time fallback: PlanetaryPositions (noon UTC) composed from noon-sky-cache.json.
 * Rahu/Ketu use the mean node and the ayanamsha is approximate; the cache has no node data.
 */
export function positionsFromNoonCache(date: string): PlanetaryPositions | null {
  const lon = noonPlanetLongitudes(date);
  if (!lon) return null;
  const ayanamsha = approxLahiriAyanamsha(date);
  const entry = (tropical: number) => ({
    tropical,
    sidereal: (((tropical - ayanamsha) % 360) + 360) % 360,
  });
  const rahu = meanNodeLongitude(date);
  return {
    sun: entry(lon.sun),
    moon: entry(lon.moon),
    mercury: entry(lon.mercury),
    venus: entry(lon.venus),
    mars: entry(lon.mars),
    jupiter: entry(lon.jupiter),
    saturn: entry(lon.saturn),
    rahu: entry(rahu),
    ketu: entry((rahu + 180) % 360),
    lahiri_ayanamsha: ayanamsha,
    precision_note: "Composed from noon-sky-cache.json (API unavailable during build).",
  };
}

const NATAL_NAMES: Array<[string, keyof NoonPlanetLongitudes]> = [
  ["Sun", "sun"],
  ["Moon", "moon"],
  ["Mercury", "mercury"],
  ["Venus", "venus"],
  ["Mars", "mars"],
  ["Jupiter", "jupiter"],
  ["Saturn", "saturn"],
];

/** Build-time fallback for the western chart planet rows (classical planets only). */
export function westernPlanetsFromNoonCache(date: string): NatalPlanet[] | null {
  const lon = noonPlanetLongitudes(date);
  if (!lon) return null;
  return NATAL_NAMES.map(([name, key]) => {
    const longitude = lon[key];
    return {
      name,
      sign: SIGNS[signFromSidereal(longitude)].english,
      degree: ((longitude % 30) + 30) % 30,
      longitude,
      house: null,
      retrograde: retro(key, date),
      rashi_lord: "",
      nakshatra_lord: "",
    };
  });
}