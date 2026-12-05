// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ComposeSkyInput } from "@/lib/horoscope/compose";

/** Never reuse a live sky snapshot older than this when the API is down. */
export const LIVE_SKY_MAX_AGE_MS = 2 * 60 * 60 * 1000;

type LiveSkyEntry = {
  sky: ComposeSkyInput;
  fetchedAtMs: number;
};

const byDate = new Map<string, LiveSkyEntry>();

/** Record a successful live API sky for this civil UTC date. */
export function rememberLiveSky(date: string, sky: ComposeSkyInput, nowMs = Date.now()): void {
  byDate.set(date, { sky, fetchedAtMs: nowMs });
}

/**
 * Return the last live sky for `date` only when it is fresher than 2 hours.
 * File-backed noon-sky-cache is never returned here.
 */
export function readFreshLiveSky(
  date: string,
  nowMs = Date.now(),
): ComposeSkyInput | null {
  const hit = byDate.get(date);
  if (!hit) return null;
  if (nowMs - hit.fetchedAtMs > LIVE_SKY_MAX_AGE_MS) {
    byDate.delete(date);
    return null;
  }
  return hit.sky;
}

/** Test helper. */
export function clearLiveSkyMemoryForTests(): void {
  byDate.clear();
}
