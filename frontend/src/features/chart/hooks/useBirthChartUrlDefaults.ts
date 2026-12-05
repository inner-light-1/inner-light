// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect, useState } from "react";

import type { ChartSystem } from "@/shared/api/types";

import {
  emptyBirthChartDefaults,
  hasBirthChartQuery,
  parseBirthChartSearch,
  type BirthChartDefaults,
  type BirthChartSearchParams,
} from "@/features/chart/lib/parseBirthChartSearch";

export function readBirthChartQuery(search: string): BirthChartSearchParams {
  return Object.fromEntries(new URLSearchParams(search).entries()) as BirthChartSearchParams;
}

/**
 * Static-export friendly replacement for server `searchParams`.
 * First render (and static HTML) uses blank defaults; after mount the share-link
 * query from `window.location.search` is applied.
 */
export function useBirthChartUrlDefaults(system: ChartSystem): {
  defaults: BirthChartDefaults;
  hasQuery: boolean;
  /** True once `window.location.search` has been read on the client. */
  ready: boolean;
} {
  const [state, setState] = useState(() => ({
    defaults: emptyBirthChartDefaults(system),
    hasQuery: false,
    ready: false,
  }));

  useEffect(() => {
    const query = readBirthChartQuery(window.location.search);
    const hasQuery = hasBirthChartQuery(query);
    setState({
      defaults: hasQuery ? parseBirthChartSearch(query, system) : emptyBirthChartDefaults(system),
      hasQuery,
      ready: true,
    });
  }, [system]);

  return state;
}
