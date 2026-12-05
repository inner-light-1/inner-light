// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import "server-only";

import { loadDailyWesternPlanets } from "@/features/daily/loadDaily";
import type { NatalPlanet } from "@/shared/api/types";

export type RetrogradesWidgetData =
  | {
      status: "success";
      date: string;
      mercuryRetrograde: boolean;
      others: { name: string; sign: string }[];
    }
  | { status: "error"; date: string; message: string };

function isListedPlanet(planet: NatalPlanet): boolean {
  return planet.name !== "Sun" && planet.name !== "Moon";
}

/** Same western chart snapshot as /astrology/retrogrades-today. */
export async function loadRetrogradesWidgetData(): Promise<RetrogradesWidgetData> {
  const sky = await loadDailyWesternPlanets();
  if (sky.status !== "success") {
    return { status: "error", date: sky.date, message: sky.message };
  }
  const planets = sky.planets.filter(isListedPlanet);
  const mercury = planets.find((planet) => planet.name === "Mercury");
  const others = planets
    .filter((planet) => planet.retrograde && planet.name !== "Mercury")
    .map((planet) => ({ name: planet.name, sign: planet.sign }));
  return {
    status: "success",
    date: sky.date,
    mercuryRetrograde: Boolean(mercury?.retrograde),
    others,
  };
}
