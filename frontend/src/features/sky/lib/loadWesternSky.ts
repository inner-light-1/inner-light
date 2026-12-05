// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import "server-only";

import { fetchCityPanchang } from "@/features/panchang/lib/fetchCityAlmanac";
import { loadTodaysSky } from "@/features/sky/lib/loadTodaysSky";
import { todayUtcDate } from "@/features/sky/lib/today";
import { composeSkyFromNoonCache } from "@/lib/horoscope/noonSkyCache";
import { getAlmanacCity } from "@/shared/config/cities";
import type { PanchangResult, PlanetaryPositions } from "@/shared/api/types";

export type WesternSky =
  | {
      status: "ready";
      date: string;
      sunTropical: number;
      moonTropical: number;
      positions: PlanetaryPositions | null;
      delhi: PanchangResult | null;
    }
  | { status: "error"; date: string; message: string };

/** Tropical Sun and Moon for today, with live sidereal and Delhi tithi when the API answers. */
export async function loadWesternSky(date = todayUtcDate()): Promise<WesternSky> {
  const sky = await loadTodaysSky();
  if (sky.status === "success") {
    const delhi = getAlmanacCity("delhi");
    const delhiPanchang = delhi ? await fetchCityPanchang(delhi, sky.date).catch(() => null) : null;
    return {
      status: "ready",
      date: sky.date,
      sunTropical: sky.positions.sun.tropical,
      moonTropical: sky.positions.moon.tropical,
      positions: sky.positions,
      delhi: delhiPanchang,
    };
  }
  const cached = composeSkyFromNoonCache(date);
  if (!cached) return { status: "error", date, message: sky.message };
  return {
    status: "ready",
    date,
    sunTropical: cached.sunLongitude,
    moonTropical: cached.moonLongitude,
    positions: null,
    delhi: null,
  };
}
