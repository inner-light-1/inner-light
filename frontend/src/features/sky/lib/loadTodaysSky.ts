// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { ApiError, type PanchangResult } from "@/shared/api/types";
import { getPanchang, getPlanetaryPositions } from "@/shared/api/server";
import { throwGenerationFailure } from "@/shared/api/generationFailure";

import { REFERENCE_SKY_PLACE, REFERENCE_SKY_TIME, todayUtcDate } from "@/features/sky/lib/today";
import type { TodaysSkyState } from "@/features/sky/lib/todaySky";

export type { TodaysSkyState } from "@/features/sky/lib/todaySky";

const LIVE_SKY_REVALIDATE_SECONDS = 3600;

export async function loadTodaysSky(): Promise<TodaysSkyState> {
  const date = todayUtcDate();
  // Build-time SSG must not wait on the live API (Vercel workers time out at 60s).
  // Callers fall back to noon-sky-cache.json.
  if (process.env.NEXT_PHASE === "phase-production-build") {
    return { status: "error", date, message: "Live sky skipped during production build" };
  }
  try {
    const positionsPromise = getPlanetaryPositions(
      {
        birth_date: date,
        birth_time: REFERENCE_SKY_TIME,
        place: REFERENCE_SKY_PLACE,
      },
      { next: { revalidate: LIVE_SKY_REVALIDATE_SECONDS } },
    );
    const panchangPromise = getPanchang(
      { ...REFERENCE_SKY_PLACE, date },
      { next: { revalidate: LIVE_SKY_REVALIDATE_SECONDS } },
    ).catch(() => null as PanchangResult | null);

    const [positions, panchang] = await Promise.all([positionsPromise, panchangPromise]);
    return { status: "success", date, positions, panchang };
  } catch (error) {
    const message =
      error instanceof ApiError
        ? error.message
        : error instanceof Error
          ? error.message
          : "Today positions could not be loaded.";
    throwGenerationFailure(message);
  }
}
