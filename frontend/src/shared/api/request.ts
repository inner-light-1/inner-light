// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  ApiError,
  type ApiErrorResponse,
  type PlaceInput,
} from "@/shared/api/types";

/** Next.js fetch cache options. ISR city pages pass `next.revalidate`. */
export type ApiFetchInit = RequestInit & {
  next?: {
    revalidate?: number | false;
    tags?: string[];
  };
  /**
   * Almanac calls are skipped during `next build` by default. Callers that already
   * restricted themselves to allowlisted/indexable cities set this to prerender data.
   */
  allowAlmanacDuringBuild?: boolean;
};

export function withQuery(path: string, query?: string): string {
  return query ? `${path}?${query}` : path;
}

export function placeSearchParams(place: PlaceInput): URLSearchParams {
  const params = new URLSearchParams();
  if ("city" in place && place.city && place.country) {
    params.set("city", place.city);
    params.set("country", place.country);
    return params;
  }
  params.set("latitude", String(place.latitude));
  params.set("longitude", String(place.longitude));
  return params;
}

const PRODUCTION_BUILD = "phase-production-build";
const ALMANAC_PATH_PREFIX = "/api/v1/panchang";
const SKY_POSITIONS_PATH = "/api/v1/astrology/western/positions";
/** Header must match Coolify `INNER_LIGHT_SERVER_API_KEY` on inner-light-api. */
export const SERVER_API_KEY_HEADER = "x-inner-light-server-key";
/** Hard cap so a slow almanac origin cannot hold a build or a revalidation. */
export const ALMANAC_FETCH_TIMEOUT_MS = 5_000;
/**
 * Hard cap for non-almanac API calls during `next build`. Without this, a hung
 * positions/chart origin can stall static generation past Next's 60s worker timeout.
 */
export const BUILD_API_FETCH_TIMEOUT_MS = 5_000;
/**
 * Cap combined start rate under the API default of 300/minute (per IP).
 * ceil(60_000 / 250) = 240ms between starts → ≤250 starts/min.
 */
const BUILD_MAX_STARTS_PER_MINUTE = 250;
const BUILD_MIN_GAP_MS = Math.ceil(60_000 / BUILD_MAX_STARTS_PER_MINUTE);
/** Build-time only: extra attempts after the shared one-retry 429 policy. */
const BUILD_429_EXTRA_ATTEMPTS = 5;
/** Fallback when Retry-After is absent: 2s, 4s, 8s… (capped). */
const BUILD_429_BASE_WAIT_MS = 2000;
const BUILD_429_MAX_WAIT_MS = 15_000;
/** Runtime / ISR: one retry, wait at most 2s. */
const RUNTIME_429_MAX_WAIT_MS = 2_000;
const FETCH_CONCURRENCY_DEFAULT = 3;
const FETCH_CONCURRENCY_MAX = 32;
/** Default in-memory TTL when next.revalidate is omitted on sky/almanac calls. */
const DEFAULT_MEMORY_TTL_SECONDS = 3600;
/** Browser-only: identical GET/POST requests (same URL + body) are reused for this long. */
export const BROWSER_MEMORY_TTL_MS = 60_000;

function isProductionBuild(): boolean {
  return process.env.NEXT_PHASE === PRODUCTION_BUILD;
}

/** Panchang, choghadiya, and moon-visibility share this prefix. */
export function isAlmanacBackendUrl(url: string): boolean {
  try {
    const path = new URL(url).pathname;
    return path === ALMANAC_PATH_PREFIX || path.startsWith(`${ALMANAC_PATH_PREFIX}/`);
  } catch {
    return false;
  }
}

/** Western positions used for daily sky / horoscope noon snapshots. */
export function isSkyBackendUrl(url: string): boolean {
  try {
    return new URL(url).pathname === SKY_POSITIONS_PATH;
  } catch {
    return false;
  }
}

export function isMemoryCachedBackendUrl(url: string): boolean {
  return isAlmanacBackendUrl(url) || isSkyBackendUrl(url);
}

function almanacSkippedDuringBuildError(): ApiError {
  return new ApiError(503, {
    code: "almanac_skipped_during_build",
    message: "Almanac requests are not made while the production build prerenders pages",
    retryable: true,
  });
}

function almanacTimeoutError(): ApiError {
  return new ApiError(504, {
    code: "almanac_timeout",
    message: "Almanac request exceeded 5 seconds; the previous cached page stays in place",
    retryable: true,
  });
}

function buildApiTimeoutError(): ApiError {
  return new ApiError(504, {
    code: "build_api_timeout",
    message: "API request exceeded 5 seconds during the production build",
    retryable: true,
  });
}

function isTimeoutError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === "AbortError" || error.name === "TimeoutError")
  );
}

function fetchConcurrency(): number {
  const raw = process.env.INNER_LIGHT_BUILD_FETCH_CONCURRENCY?.trim();
  if (!raw) return FETCH_CONCURRENCY_DEFAULT;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return FETCH_CONCURRENCY_DEFAULT;
  return Math.min(Math.floor(parsed), FETCH_CONCURRENCY_MAX);
}

let activeFetches = 0;
const concurrencyWaiters: Array<() => void> = [];
/** Serializes start-time accounting so gaps stay global across the pool. */
let rateGate: Promise<void> = Promise.resolve();
let lastBuildStart = 0;

function acquireConcurrencySlot(): Promise<void> {
  const limit = fetchConcurrency();
  if (activeFetches < limit) {
    activeFetches += 1;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    concurrencyWaiters.push(() => {
      activeFetches += 1;
      resolve();
    });
  });
}

function releaseConcurrencySlot(): void {
  activeFetches -= 1;
  const next = concurrencyWaiters.shift();
  if (next) next();
}

async function waitSharedStartGap(): Promise<void> {
  if (!isProductionBuild()) return;
  const scheduled = rateGate.then(async () => {
    const wait = lastBuildStart + BUILD_MIN_GAP_MS - Date.now();
    if (wait > 0) {
      await new Promise((resolve) => {
        setTimeout(resolve, wait);
      });
    }
    lastBuildStart = Date.now();
  });
  rateGate = scheduled.then(
    () => undefined,
    () => undefined,
  );
  await scheduled;
}

/**
 * Cap concurrent API calls at 3 per instance (override via
 * INNER_LIGHT_BUILD_FETCH_CONCURRENCY). During `next build`, also keep start
 * spacing ≤250/min.
 */
async function withFetchGate<T>(fn: () => Promise<T>): Promise<T> {
  await acquireConcurrencySlot();
  try {
    await waitSharedStartGap();
    return await fn();
  } finally {
    releaseConcurrencySlot();
  }
}

/** Parse Retry-After as delay-seconds (preferred) or HTTP-date. */
export function parseRetryAfterSeconds(
  header: string | null,
  nowMs: number = Date.now(),
): number | null {
  if (!header) return null;
  const trimmed = header.trim();
  if (!trimmed) return null;
  if (/^\d+$/.test(trimmed)) {
    const seconds = Number.parseInt(trimmed, 10);
    return Number.isFinite(seconds) && seconds >= 0 ? seconds : null;
  }
  const when = Date.parse(trimmed);
  if (!Number.isFinite(when)) return null;
  return Math.max(0, Math.ceil((when - nowMs) / 1000));
}

/** Build-time backoff when Retry-After is missing or long. */
export function waitMsFor429(attempt: number, retryAfterSeconds: number | null): number {
  if (retryAfterSeconds != null) {
    return Math.min(retryAfterSeconds * 1000, BUILD_429_MAX_WAIT_MS);
  }
  const exponential = BUILD_429_BASE_WAIT_MS * 2 ** attempt;
  return Math.min(exponential, BUILD_429_MAX_WAIT_MS);
}

/** Runtime / ISR: retry once after min(retryAfterSeconds, 2s). */
export function waitMsFor429Once(retryAfterSeconds: number | null): number {
  const seconds = retryAfterSeconds != null ? retryAfterSeconds : 2;
  return Math.min(seconds, 2) * 1000;
}

function serverApiKeyHeaders(): Record<string, string> {
  const key = process.env.INNER_LIGHT_SERVER_API_KEY?.trim();
  if (!key) return {};
  return { [SERVER_API_KEY_HEADER]: key };
}

async function errorFromResponse(response: Response): Promise<ApiError> {
  const payload = (await response.json().catch(() => null)) as ApiErrorResponse | null;
  const retryAfterSeconds = parseRetryAfterSeconds(response.headers.get("Retry-After"));
  return new ApiError(
    response.status,
    payload?.error ?? {
      code: "http_error",
      message: response.statusText || `Request failed with ${response.status}`,
      retryable: response.status === 429 || response.status >= 500,
    },
    { retryAfterSeconds },
  );
}

type MemoryEntry = {
  expiresAt: number;
  value: unknown;
};

const memoryCache = new Map<string, MemoryEntry>();
const inflight = new Map<string, Promise<unknown>>();

function requestCacheKey(url: string, init?: ApiFetchInit): string {
  const method = (init?.method ?? "GET").toUpperCase();
  const body = typeof init?.body === "string" ? init.body : "";
  return `${method}:${url}:${body}`;
}

function memoryTtlMs(url: string, init?: ApiFetchInit): number {
  if (!isMemoryCachedBackendUrl(url)) {
    // Static export: browser calls hit the public API directly, so dedupe repeats briefly.
    if (typeof window !== "undefined" && init?.cache !== "no-store") {
      return BROWSER_MEMORY_TTL_MS;
    }
    return 0;
  }
  if (init?.cache === "no-store") return 0;
  const revalidate = init?.next?.revalidate;
  if (revalidate === false) return 0;
  if (typeof revalidate === "number" && Number.isFinite(revalidate) && revalidate >= 0) {
    return revalidate * 1000;
  }
  return DEFAULT_MEMORY_TTL_SECONDS * 1000;
}

function readMemoryCache<T>(key: string): T | undefined {
  const hit = memoryCache.get(key);
  if (!hit) return undefined;
  if (hit.expiresAt <= Date.now()) {
    memoryCache.delete(key);
    return undefined;
  }
  return hit.value as T;
}

function writeMemoryCache(key: string, value: unknown, ttlMs: number): void {
  if (ttlMs <= 0) return;
  memoryCache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

/** Test helper: clear in-memory sky/almanac cache and in-flight map. */
export function clearApiRequestMemoryStateForTests(): void {
  memoryCache.clear();
  inflight.clear();
  activeFetches = 0;
  concurrencyWaiters.length = 0;
  lastBuildStart = 0;
  rateGate = Promise.resolve();
}

async function fetchJsonOnce<T>(url: string, fetchInit: ApiFetchInit): Promise<T> {
  const almanac = isAlmanacBackendUrl(url);
  const buildTimeout = isProductionBuild();
  let response: Response;
  try {
    response = await fetch(url, fetchInit);
  } catch (error) {
    if (almanac && isTimeoutError(error)) throw almanacTimeoutError();
    if (buildTimeout && isTimeoutError(error)) throw buildApiTimeoutError();
    throw error;
  }
  if (response.ok) {
    return (await response.json()) as T;
  }
  throw await errorFromResponse(response);
}

async function fetchJsonWith429Retry<T>(url: string, fetchInit: ApiFetchInit): Promise<T> {
  const build = isProductionBuild();
  // Always allow one 429 retry; build may retry further with longer backoff.
  const maxAttempts = build ? 1 + BUILD_429_EXTRA_ATTEMPTS : 2;
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      return await fetchJsonOnce<T>(url, fetchInit);
    } catch (error) {
      lastError = error;
      const is429 = error instanceof ApiError && error.status === 429;
      if (!is429 || attempt >= maxAttempts - 1) throw error;
      const waitMs = build
        ? waitMsFor429(attempt, error.retryAfterSeconds)
        : waitMsFor429Once(error.retryAfterSeconds);
      await new Promise((resolve) => {
        setTimeout(resolve, waitMs);
      });
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new ApiError(500, { code: "http_error", message: "request failed", retryable: true });
}

export async function requestJson<T>(url: string, init?: ApiFetchInit): Promise<T> {
  if (isProductionBuild() && isAlmanacBackendUrl(url) && !init?.allowAlmanacDuringBuild) {
    throw almanacSkippedDuringBuildError();
  }

  const cacheKey = requestCacheKey(url, init);
  const ttlMs = memoryTtlMs(url, init);
  if (ttlMs > 0) {
    const cached = readMemoryCache<T>(cacheKey);
    if (cached !== undefined) return cached;
    const pending = inflight.get(cacheKey);
    if (pending) return pending as Promise<T>;
  }

  const run = withFetchGate(async () => {
    const almanac = isAlmanacBackendUrl(url);
    const buildTimeout = isProductionBuild();
    const { headers, cache, next, allowAlmanacDuringBuild: _allow, ...rest } = init ?? {};
    void _allow;
    const hasRevalidate = next != null && next.revalidate != null;
    const timeoutMs = almanac
      ? ALMANAC_FETCH_TIMEOUT_MS
      : buildTimeout
        ? BUILD_API_FETCH_TIMEOUT_MS
        : null;
    const fetchInit: ApiFetchInit = {
      ...rest,
      ...(timeoutMs != null ? { signal: AbortSignal.timeout(timeoutMs) } : {}),
      ...(hasRevalidate ? { next } : { cache: cache ?? "no-store", ...(next ? { next } : {}) }),
      headers: {
        Accept: "application/json",
        ...(rest.body ? { "Content-Type": "application/json" } : {}),
        ...serverApiKeyHeaders(),
        ...headers,
      },
    };
    return fetchJsonWith429Retry<T>(url, fetchInit);
  });

  if (ttlMs <= 0) {
    return run;
  }

  const shared = run.then(
    (value) => {
      writeMemoryCache(cacheKey, value, ttlMs);
      inflight.delete(cacheKey);
      return value;
    },
    (error) => {
      inflight.delete(cacheKey);
      throw error;
    },
  );
  inflight.set(cacheKey, shared);
  return shared;
}

/** @deprecated Use RUNTIME_429_MAX_WAIT_MS via waitMsFor429Once; kept for tests. */
export const RUNTIME_429_RETRY_CAP_MS = RUNTIME_429_MAX_WAIT_MS;
