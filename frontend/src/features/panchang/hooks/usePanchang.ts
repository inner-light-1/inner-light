// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useQuery } from "@tanstack/react-query";
import { useRef } from "react";

import type { PanchangQuery, PanchangResult } from "@/shared/api/types";

import { loadAlmanac } from "@/features/panchang/lib/almanacClientData";

export type { PanchangQuery, PanchangResult };

const STALE_MS = 5 * 60 * 1000;

/**
 * Static-export friendly: tries `/data/almanac/panchang/{slug}/{date}.json` first,
 * then the public API. Date changes are debounced (300ms) and cached in memory + sessionStorage.
 */
export function usePanchang(query: PanchangQuery | null, initialData?: PanchangResult) {
  const lastDate = useRef<string | undefined>(query?.date);
  return useQuery<PanchangResult, Error>({
    queryKey: ["panchang", query],
    queryFn: async ({ signal }) => {
      const q = query as PanchangQuery;
      const dateChanged = lastDate.current !== undefined && lastDate.current !== q.date;
      lastDate.current = q.date;
      return loadAlmanac<PanchangResult>("panchang", q, { signal, debounce: dateChanged });
    },
    enabled: query != null,
    initialData: query != null ? initialData : undefined,
    staleTime: STALE_MS,
  });
}
