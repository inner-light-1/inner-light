// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useQuery } from "@tanstack/react-query";
import { useRef } from "react";

import type { ChoghadiyaPeriod, PanchangQuery } from "@/shared/api/types";

import { loadAlmanac } from "@/features/panchang/lib/almanacClientData";

const STALE_MS = 5 * 60 * 1000;

/**
 * Static-export friendly: tries `/data/almanac/choghadiya/{slug}/{date}.json` first,
 * then the public API. Date changes are debounced (300ms) and cached in memory + sessionStorage.
 */
export function useChoghadiya(query: PanchangQuery | null, initialData?: ChoghadiyaPeriod[]) {
  const lastDate = useRef<string | undefined>(query?.date);
  return useQuery<ChoghadiyaPeriod[], Error>({
    queryKey: ["choghadiya", query],
    queryFn: async ({ signal }) => {
      const q = query as PanchangQuery;
      const dateChanged = lastDate.current !== undefined && lastDate.current !== q.date;
      lastDate.current = q.date;
      return loadAlmanac<ChoghadiyaPeriod[]>("choghadiya", q, { signal, debounce: dateChanged });
    },
    enabled: query != null,
    initialData: query != null ? initialData : undefined,
    staleTime: STALE_MS,
  });
}
