// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { readFile } from "node:fs/promises";
import path from "node:path";

import type { ApiFetchInit } from "@/shared/api/request";
import { getChoghadiya, getPanchang } from "@/shared/api/server";
import type { ChoghadiyaPeriod, PanchangResult } from "@/shared/api/types";
import { ApiError } from "@/shared/api/types";
import { shouldPrebuildAlmanacCity } from "@/lib/seo/indexPolicy";
import {
  ALMANAC_REVALIDATE_SECONDS,
  almanacStaticParams,
  type AlmanacCity,
} from "@/shared/config/cities";

const ISR = { next: { revalidate: ALMANAC_REVALIDATE_SECONDS } } as const;

/** Brief pause before the single retry on timeout / 5xx / network errors. */
const RETRY_PAUSE_MS = 250;

/**
 * City loaders gate by `isAlmanacIndexCity` before calling the API, so the shared
 * client's blanket "skip almanac during build" guard is lifted for these calls.
 */
function almanacFetchInit(fresh: boolean): ApiFetchInit {
  return fresh
    ? { cache: "no-store", allowAlmanacDuringBuild: true }
    : { ...ISR, allowAlmanacDuringBuild: true };
}

export function fetchCityPanchang(
  city: AlmanacCity,
  date: string,
  fresh = false,
): Promise<PanchangResult> {
  return getPanchang(
    {
      latitude: city.latitude,
      longitude: city.longitude,
      date,
    },
    almanacFetchInit(fresh),
  );
}

export function fetchCityChoghadiya(
  city: AlmanacCity,
  date: string,
  fresh = false,
): Promise<ChoghadiyaPeriod[]> {
  return getChoghadiya(
    {
      latitude: city.latitude,
      longitude: city.longitude,
      date,
    },
    almanacFetchInit(fresh),
  );
}

export function isProductionBuild(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

/**
 * Cities whose almanac window is prebuilt in CI (INDEXABLE_CITIES ∪ GSC).
 * Kept for callers/tests; loaders no longer hit the live API during `next build`.
 */
export function isAlmanacIndexCity(slug: string): boolean {
  return shouldPrebuildAlmanacCity(slug);
}

function logAlmanacFetchFailure(kind: "panchang" | "choghadiya", city: AlmanacCity, error: unknown): void {
  const detail = error instanceof Error ? error.message : String(error);
  console.warn(
    `[almanac] ${kind} fetch failed for ${city.slug}; serving page shell without preloaded data`,
    detail,
  );
}

function assertPrebuiltAlmanac<T>(
  kind: "panchang" | "choghadiya",
  city: AlmanacCity,
  date: string,
  data: T | null,
  requirePrebuilt: boolean,
): T | null {
  if (data != null) return data;
  // Only the city page's primary "today" payload is required. Year-stats and
  // out-of-window dates may miss JSON without failing the whole static build.
  if (requirePrebuilt && isProductionBuild() && isAlmanacIndexCity(city.slug)) {
    // Soft-fail: a single missing city/date must not block the whole static
    // deploy (Cloudflare). Page still ships as a client-loadable shell.
    console.error(
      `[almanac] empty ${kind} for indexable city ${city.slug} on ${date}; run prebuild:almanac and fix API failures`,
    );
    return null;
  }
  console.warn(
    `[almanac] ${kind} missing prebuilt JSON for ${city.slug} ${date}; serving page shell without preloaded data`,
  );
  return null;
}

type LoadAlmanacOptions = {
  /** When true during `next build`, missing JSON for an indexable city fails the build. */
  requirePrebuilt?: boolean;
};

function isRetryableAlmanacError(error: unknown): boolean {
  if (!(error instanceof ApiError)) return true;
  if (error.status === 429) return true;
  if (error.status >= 500) return true;
  if (error.code === "almanac_timeout" || error.code === "build_api_timeout") return true;
  return error.retryable;
}

async function withOneRetry<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (!isRetryableAlmanacError(error)) throw error;
    await new Promise((resolve) => {
      setTimeout(resolve, RETRY_PAUSE_MS);
    });
    return run();
  }
}

async function readPrebuiltAlmanac<T>(
  kind: "panchang" | "choghadiya",
  slug: string,
  date: string,
): Promise<T | null> {
  const file = path.join(process.cwd(), "public", "data", "almanac", kind, slug, `${date}.json`);
  try {
    const raw = await readFile(file, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Timeout + one retry live inside the shared API client (5s + 429 retry).
 * During `next build` / static export: prebuilt JSON only — never the live API.
 * Festival guides and out-of-window dates miss the 7-day window and must not
 * block SSG on 5s timeouts (that was stalling ~600 pages past the job limit).
 * On miss/failure returns null so pages render a shell (client can load data).
 */
export async function loadCityPanchang(
  city: AlmanacCity,
  date: string,
  fresh = false,
  opts: LoadAlmanacOptions = {},
): Promise<PanchangResult | null> {
  if (isProductionBuild() && !fresh) {
    const data = await readPrebuiltAlmanac<PanchangResult>("panchang", city.slug, date);
    return assertPrebuiltAlmanac("panchang", city, date, data, opts.requirePrebuilt === true);
  }
  try {
    return await withOneRetry(() => fetchCityPanchang(city, date, fresh));
  } catch (error) {
    logAlmanacFetchFailure("panchang", city, error);
    return null;
  }
}

export async function loadCityChoghadiya(
  city: AlmanacCity,
  date: string,
  fresh = false,
  opts: LoadAlmanacOptions = {},
): Promise<ChoghadiyaPeriod[] | null> {
  if (isProductionBuild() && !fresh) {
    const data = await readPrebuiltAlmanac<ChoghadiyaPeriod[]>("choghadiya", city.slug, date);
    return assertPrebuiltAlmanac("choghadiya", city, date, data, opts.requirePrebuilt === true);
  }
  try {
    return await withOneRetry(() => fetchCityChoghadiya(city, date, fresh));
  } catch (error) {
    logAlmanacFetchFailure("choghadiya", city, error);
    return null;
  }
}

/**
 * Static export: prerender every known city. Indexable cities embed data at
 * build time; the rest render a shell (client loads data). Pair with
 * `dynamicParams = false` on the city pages.
 */
export function almanacGenerateStaticParams(): { city: string }[] {
  return almanacStaticParams();
}
