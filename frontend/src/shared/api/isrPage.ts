// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

import { throwGenerationFailure } from "@/shared/api/generationFailure";

/**
 * Static-export page wrapper. Loaders already fall back to noon-sky-cache.json during
 * `next build` when the API fails (see features/daily/loadDaily.ts, lib/horoscope/loadSky.ts),
 * so a throw here means neither the API nor the cache could supply the sky: rethrow so the
 * build fails loudly instead of publishing "Reading unavailable" HTML.
 * Never catch into fallback copy ("could not be loaded").
 */
export async function renderIsrPage(render: () => Promise<ReactNode>): Promise<ReactNode> {
  try {
    return await render();
  } catch (error) {
    throwGenerationFailure(error);
  }
}