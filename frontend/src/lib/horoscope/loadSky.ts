// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import "server-only";

import {
  DAILY_REVALIDATE_SECONDS,
  isDailyApiUsable,
  loadPositionsForDate,
} from "@/features/daily/loadDaily";
import { REFERENCE_SKY_PLACE } from "@/features/sky/lib/today";
import { isPlanetRetrogradeOnUtcDate } from "@/features/sky/lib/skyStationsCatalog";
import type { ComposeSkyInput } from "@/lib/horoscope/compose";
import {
  rememberLiveSky,
  readFreshLiveSky,
} from "@/lib/horoscope/liveSkyMemory";
import { findMoonSignChangeOnUtcDate } from "@/lib/horoscope/moonIngress";
import { composeSkyFromNoonCache } from "@/lib/horoscope/noonSkyCache";
import type { RulerPlanetKey } from "@/lib/horoscope/signRulers";
import { signSlugFromLongitude } from "@/lib/horoscope/signSlug";
import { getPlanetaryPositions } from "@/shared/api/server";
import type { PlanetaryPositions } from "@/shared/api/types";

function clockFromIso(isoUtc: string): { date: string; time: string } {
  const date = isoUtc.slice(0, 10);
  const time = isoUtc.slice(11, 19) || "00:00:00";
  return { date, time };
}

async function moonLongitudeAtIso(isoUtc: string): Promise<number> {
  const { date, time } = clockFromIso(isoUtc);
  const positions = await getPlanetaryPositions(
    {
      birth_date: date,
      birth_time: time,
      place: REFERENCE_SKY_PLACE,
    },
    { next: { revalidate: DAILY_REVALIDATE_SECONDS } },
  );
  return positions.moon.tropical;
}

function retroFlags(date: string): Record<RulerPlanetKey, boolean> {
  return {
    sun: false,
    moon: false,
    mercury: isPlanetRetrogradeOnUtcDate("mercury", date),
    venus: isPlanetRetrogradeOnUtcDate("venus", date),
    mars: isPlanetRetrogradeOnUtcDate("mars", date),
    jupiter: isPlanetRetrogradeOnUtcDate("jupiter", date),
    saturn: isPlanetRetrogradeOnUtcDate("saturn", date),
  };
}

function planetsFromPositions(positions: PlanetaryPositions): ComposeSkyInput["planets"] {
  return {
    sun: positions.sun.tropical,
    moon: positions.moon.tropical,
    mercury: positions.mercury.tropical,
    venus: positions.venus.tropical,
    mars: positions.mars.tropical,
    jupiter: positions.jupiter.tropical,
    saturn: positions.saturn.tropical,
  };
}

async function loadComposeSkyUncached(date: string): Promise<ComposeSkyInput> {
  const noon = await loadPositionsForDate(date);
  if (noon.status !== "success") {
    throw new Error(`Sky unavailable for ${date}`);
  }

  const positions = noon.positions;
  const moonSign = signSlugFromLongitude(positions.moon.tropical);
  const sunSign = signSlugFromLongitude(positions.sun.tropical);
  const retrograde = retroFlags(date);

  let moonSignChange = null;
  if (isDailyApiUsable()) {
    try {
      moonSignChange = await findMoonSignChangeOnUtcDate(date, moonLongitudeAtIso);
    } catch {
      moonSignChange = null;
    }
  }

  const sky: ComposeSkyInput = {
    moonSign,
    sunSign,
    sunLongitude: positions.sun.tropical,
    moonLongitude: positions.moon.tropical,
    planets: planetsFromPositions(positions),
    retrograde,
    mercuryRetrograde: retrograde.mercury,
    venusRetrograde: retrograde.venus,
    moonSignChange,
  };
  rememberLiveSky(date, sky);
  return sky;
}

const MEMO_TTL_MS = 60 * 60 * 1000;
const skyMemo = new Map<string, { at: number; promise: Promise<ComposeSkyInput> }>();

/** Per-process memo (replaces unstable_cache): one compose per UTC date per build/worker. */
function memoizedComposeSky(date: string): Promise<ComposeSkyInput> {
  const hit = skyMemo.get(date);
  if (hit && Date.now() - hit.at < MEMO_TTL_MS) return hit.promise;
  const promise = loadComposeSkyUncached(date);
  skyMemo.set(date, { at: Date.now(), promise });
  promise.catch(() => {
    if (skyMemo.get(date)?.promise === promise) skyMemo.delete(date);
  });
  return promise;
}

/**
 * Load noon-UTC sky for composeReading (direct calls; no Next data cache under static export).
 * Build: live API (via loadPositionsForDate, which already falls back to noon-sky-cache.json
 * for positions); if the whole compose still fails, compose straight from the file cache.
 * Runtime/dev: live API → remember; on failure reuse last live sky only if <2h old.
 */
export async function loadComposeSky(date: string): Promise<ComposeSkyInput | null> {
  try {
    return await memoizedComposeSky(date);
  } catch (error) {
    if (process.env.NEXT_PHASE === "phase-production-build") {
      return composeSkyFromNoonCache(date);
    }
    const fresh = readFreshLiveSky(date);
    if (fresh) return fresh;
    throw error;
  }
}