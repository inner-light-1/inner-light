// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { LocationCandidate } from "@/shared/api/types";

const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 500;

type CacheEntry = {
  expiresAt: number;
  data: LocationCandidate[];
};

/** In-memory LRU for remote location-search results (7-day TTL). */
const cache = new Map<string, CacheEntry>();

export function normalizeLocationQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, " ");
}

export function locationCacheKey(query: string, limit: number | undefined): string {
  return `${normalizeLocationQuery(query)}|${limit ?? ""}`;
}

export function getCachedLocationSearch(key: string): LocationCandidate[] | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  // Refresh LRU order.
  cache.delete(key);
  cache.set(key, entry);
  return entry.data;
}

export function setCachedLocationSearch(key: string, data: LocationCandidate[]): void {
  if (cache.has(key)) cache.delete(key);
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
  while (cache.size > MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined) break;
    cache.delete(oldest);
  }
}

export const LOCATION_SEARCH_UPSTREAM_TIMEOUT_MS = 1500;
export const LOCATION_SEARCH_CACHE_TTL_MS = CACHE_TTL_MS;
