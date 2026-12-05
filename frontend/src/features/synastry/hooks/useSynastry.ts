// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getChart,
  getGunaMilan,
  getSynastry,
  type GunaMilanResult,
  type KundliResult,
  type NatalChartResult,
  type SynastryRequest,
  type SynastryResult,
} from "@/shared/api/client";
import { ApiError } from "@/shared/api/types";

/** Exact message from inner-light-api GunaMilanTimeRequiredError. */
export const GUNA_MILAN_TIME_REQUIRED =
  "Guna Milan requires a known birth time for both people. The eight kootas are computed from each Moon's nakshatra and sign; an unknown or midnight time can put the Moon in the wrong nakshatra and silently mis-score Nadi Dosha.";

export type SynastryPageData = {
  synastry: SynastryResult;
  personA: NatalChartResult | null;
  personB: NatalChartResult | null;
  vedicA: KundliResult | null;
  vedicB: KundliResult | null;
  gunaMilan: GunaMilanResult | null;
  gunaMilanUnavailable: string | null;
};

function timeKnown(person: SynastryRequest["person_a"]): boolean {
  return person.birth_time_unknown !== true && Boolean(person.birth_time);
}

async function loadGunaMilan(
  request: SynastryRequest,
): Promise<{ result: GunaMilanResult | null; unavailable: string | null }> {
  if (!timeKnown(request.person_a) || !timeKnown(request.person_b)) {
    return { result: null, unavailable: GUNA_MILAN_TIME_REQUIRED };
  }
  try {
    return { result: await getGunaMilan(request), unavailable: null };
  } catch (error) {
    const message =
      error instanceof ApiError ? error.message : "Guna Milan could not be calculated.";
    return { result: null, unavailable: message };
  }
}

async function loadSynastryPage(request: SynastryRequest): Promise<SynastryPageData> {
  const [synastry, chartA, chartB, guna] = await Promise.all([
    getSynastry(request),
    getChart({ ...request.person_a, system: "both" }),
    getChart({ ...request.person_b, system: "both" }),
    loadGunaMilan(request),
  ]);
  return {
    synastry,
    personA: chartA.western ?? null,
    personB: chartB.western ?? null,
    vedicA: chartA.vedic ?? null,
    vedicB: chartB.vedic ?? null,
    gunaMilan: guna.result,
    gunaMilanUnavailable: guna.unavailable,
  };
}

export function useSynastry(request: SynastryRequest | null) {
  return useQuery<SynastryPageData, Error>({
    queryKey: ["synastry", request],
    queryFn: () => loadSynastryPage(request as SynastryRequest),
    enabled: request != null,
  });
}
