// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import "server-only";

import { throwGenerationFailure } from "@/shared/api/generationFailure";
import { ApiError } from "@/shared/api/types";
import { getChart, getPlanetaryPositions } from "@/shared/api/server";
import {
  positionsFromNoonCache,
  westernPlanetsFromNoonCache,
} from "@/lib/horoscope/noonSkyCache";
import type { NatalPlanet, PlaceInput, PlanetaryPositions } from "@/shared/api/types";

import { REFERENCE_SKY_PLACE, REFERENCE_SKY_TIME, todayUtcDate } from "@/features/sky/lib/today";

export const DAILY_REVALIDATE_SECONDS = 86_400;

const dailyFetch = { next: { revalidate: DAILY_REVALIDATE_SECONDS } };

export type DailyPositionsState =
  | { status: "success"; date: string; positions: PlanetaryPositions }
  | { status: "error"; date: string; message: string };

export type DailyChartState =
  | { status: "success"; date: string; planets: NatalPlanet[] }
  | { status: "error"; date: string; message: string };

function failMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}

async function loadPositions(
  date: string,
  time: string,
  place: PlaceInput,
): Promise<DailyPositionsState> {
  try {
    const positions = await getPlanetaryPositions(
      {
        birth_date: date,
        birth_time: time,
        place,
      },
      dailyFetch,
    );
    return { status: "success", date, positions };
  } catch (error) {
    return {
      status: "error",
      date,
      message: failMessage(error, "Today’s positions could not be loaded."),
    };
  }
}

async function fetchWesternPlanets(date: string): Promise<DailyChartState> {
  try {
    const chart = await getChart(
      {
        birth_date: date,
        birth_time: REFERENCE_SKY_TIME,
        place: REFERENCE_SKY_PLACE,
        system: "western",
      },
      dailyFetch,
    );
    return { status: "success", date, planets: chart.western?.planets ?? [] };
  } catch (error) {
    return {
      status: "error",
      date,
      message: failMessage(error, "Today’s chart could not be loaded."),
    };
  }
}

function isProductionBuild(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

/**
 * Build-time circuit breaker: once the API has failed a few times in this worker,
 * stop calling it and use noon-sky-cache.json so a dead origin cannot stall SSG.
 */
const BUILD_API_FAILURE_LIMIT = 3;
let buildApiFailures = 0;

/** True outside `next build`, or while the build-time API breaker is still closed. */
export function isDailyApiUsable(): boolean {
  return !isProductionBuild() || buildApiUsable();
}

function buildApiUsable(): boolean {
  return buildApiFailures < BUILD_API_FAILURE_LIMIT;
}

function noteBuildApiResult(ok: boolean): void {
  buildApiFailures = ok ? 0 : buildApiFailures + 1;
}

/** Test helper. */
export function resetBuildApiBreakerForTests(): void {
  buildApiFailures = 0;
}

/**
 * Direct (uncached) load; static export bakes the result into HTML at build time.
 * During `next build`, an API failure falls back to noon-sky-cache.json; otherwise
 * failures throw so the build / dev server surfaces them.
 */
export async function loadPositionsForDate(date: string): Promise<DailyPositionsState> {
  const build = isProductionBuild();
  if (!build || buildApiUsable()) {
    const result = await loadPositions(date, REFERENCE_SKY_TIME, REFERENCE_SKY_PLACE);
    if (build) noteBuildApiResult(result.status === "success");
    if (result.status === "success") return result;
    if (!build) throwGenerationFailure(result.message);
    const cached = positionsFromNoonCache(date);
    if (cached) return { status: "success", date, positions: cached };
    throwGenerationFailure(result.message);
  }
  const cached = positionsFromNoonCache(date);
  if (cached) return { status: "success", date, positions: cached };
  throwGenerationFailure(`Sky unavailable for ${date} (API skipped, no noon-sky-cache entry)`);
}

async function loadWesternPlanetsForDate(date: string): Promise<DailyChartState> {
  const build = isProductionBuild();
  if (!build || buildApiUsable()) {
    const result = await fetchWesternPlanets(date);
    if (build) noteBuildApiResult(result.status === "success");
    if (result.status === "success") return result;
    if (!build) throwGenerationFailure(result.message);
    const cached = westernPlanetsFromNoonCache(date);
    if (cached) return { status: "success", date, planets: cached };
    throwGenerationFailure(result.message);
  }
  const cached = westernPlanetsFromNoonCache(date);
  if (cached) return { status: "success", date, planets: cached };
  throwGenerationFailure(`Chart unavailable for ${date} (API skipped, no noon-sky-cache entry)`);
}

export async function loadDailyPositions(): Promise<DailyPositionsState> {
  return loadPositionsForDate(todayUtcDate());
}

export async function loadHoroscopeTransits(): Promise<DailyPositionsState> {
  return loadDailyPositions();
}

/**
 * Retrograde flags are on natal/kundli planet rows, not on the positions payload.
 * Same noon UTC / 0° snapshot as the daily positions table.
 */
export async function loadDailyWesternPlanets(): Promise<DailyChartState> {
  return loadWesternPlanetsForDate(todayUtcDate());
}
