// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { ALMANAC_CITIES, findAlmanacCityByPlace } from "@/shared/config/cities";
import { PUBLIC_BACKEND_PATHS } from "@/shared/api/publicBackendPaths";
import { publicApiUrl as buildPublicApiUrl } from "@/shared/api/publicOrigin";
import { placeSearchParams, requestJson } from "@/shared/api/request";
import type { ChoghadiyaPeriod, PanchangQuery, PanchangResult } from "@/shared/api/types";

/**
 * Browser data loader for static export:
 *   1. same-origin prebuilt JSON (`/data/almanac/{kind}/{slug}/{date}.json`)
 *   2. public API (`NEXT_PUBLIC_INNER_LIGHT_API_BASE_URL` + backend path)
 * Results are cached in memory and sessionStorage.
 */

export type AlmanacKind = "panchang" | "choghadiya";

export const ALMANAC_DEBOUNCE_MS = 300;
const SESSION_PREFIX = "inner-light-almanac:";
const SESSION_TTL_MS = 6 * 60 * 60 * 1000;

const memory = new Map<string, unknown>();

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const id = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(id);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/** Resolve a catalogue city slug from a query (lat/lon exact match, else city + country). */
export function almanacSlugForQuery(query: PanchangQuery): string | null {
  if ("latitude" in query && "longitude" in query) {
    const hit = ALMANAC_CITIES.find(
      (city) => city.latitude === query.latitude && city.longitude === query.longitude,
    );
    return hit?.slug ?? null;
  }
  if ("city" in query && query.city && query.country) {
    return findAlmanacCityByPlace(query.city, query.country)?.slug ?? null;
  }
  return null;
}

export function almanacStaticDataPath(kind: AlmanacKind, slug: string, date: string): string {
  return `/data/almanac/${kind}/${slug}/${date}.json`;
}

export function almanacCacheKey(kind: AlmanacKind, query: PanchangQuery): string {
  const slug = almanacSlugForQuery(query);
  const place =
    slug ??
    ("latitude" in query
      ? `${query.latitude},${query.longitude}`
      : `${query.city}|${query.country}`);
  return `${kind}:${place}:${query.date ?? ""}`;
}

function readSession<T>(key: string): T | undefined {
  if (typeof sessionStorage === "undefined") return undefined;
  try {
    const raw = sessionStorage.getItem(`${SESSION_PREFIX}${key}`);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { at: number; value: T };
    if (Date.now() - parsed.at > SESSION_TTL_MS) {
      sessionStorage.removeItem(`${SESSION_PREFIX}${key}`);
      return undefined;
    }
    return parsed.value;
  } catch {
    return undefined;
  }
}

function writeSession(key: string, value: unknown): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(`${SESSION_PREFIX}${key}`, JSON.stringify({ at: Date.now(), value }));
  } catch {
    // quota / private mode
  }
}

export function readAlmanacCache<T>(key: string): T | undefined {
  if (memory.has(key)) return memory.get(key) as T;
  const stored = readSession<T>(key);
  if (stored !== undefined) memory.set(key, stored);
  return stored;
}

export function writeAlmanacCache(key: string, value: unknown): void {
  memory.set(key, value);
  writeSession(key, value);
}

/** Test helper. */
export function clearAlmanacCache(): void {
  memory.clear();
}

/**
 * Fetch only the same-origin prebuilt static JSON (`/data/almanac/{kind}/{slug}/{date}.json`)
 * with memory/sessionStorage caching, returning null if unavailable.
 */
export async function fetchPrebuiltAlmanacJson<T>(
  kind: AlmanacKind,
  slug: string,
  date: string,
  signal?: AbortSignal,
): Promise<T | null> {
  const key = `${kind}:${slug}:${date}`;
  const cached = readAlmanacCache<T>(key);
  if (cached !== undefined) return cached;
  const prebuilt = await fetchStaticJson<T>(kind, slug, date, signal);
  if (prebuilt != null) {
    writeAlmanacCache(key, prebuilt);
  }
  return prebuilt;
}

async function fetchStaticJson<T>(
  kind: AlmanacKind,
  slug: string,
  date: string,
  signal?: AbortSignal,
): Promise<T | null> {
  try {
    const response = await fetch(almanacStaticDataPath(kind, slug, date), {
      headers: { Accept: "application/json" },
      signal,
    });
    if (!response.ok) return null;
    // Static hosts may answer misses with an HTML 200 fallback.
    const type = response.headers.get("content-type") ?? "";
    if (type && !type.includes("json")) return null;
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    return null;
  }
}

function publicApiUrl(kind: AlmanacKind, query: PanchangQuery): string {
  const params = placeSearchParams(query);
  if (query.date) params.set("date", query.date);
  const path = kind === "panchang" ? PUBLIC_BACKEND_PATHS.panchang : PUBLIC_BACKEND_PATHS.choghadiya;
  return `${buildPublicApiUrl(path)}?${params.toString()}`;
}

export async function loadAlmanac<T extends PanchangResult | ChoghadiyaPeriod[]>(
  kind: AlmanacKind,
  query: PanchangQuery,
  options: { signal?: AbortSignal; debounce?: boolean } = {},
): Promise<T> {
  const key = almanacCacheKey(kind, query);
  const cached = readAlmanacCache<T>(key);
  if (cached !== undefined) return cached;

  const { signal, debounce } = options;
  if (debounce) await sleep(ALMANAC_DEBOUNCE_MS, signal);

  const slug = almanacSlugForQuery(query);
  if (slug && query.date) {
    const prebuilt = await fetchStaticJson<T>(kind, slug, query.date, signal);
    if (prebuilt != null) {
      writeAlmanacCache(key, prebuilt);
      return prebuilt;
    }
  }

  const url = publicApiUrl(kind, query);
  const live = await requestJson<T>(url, { signal });
  writeAlmanacCache(key, live);
  return live;
}
