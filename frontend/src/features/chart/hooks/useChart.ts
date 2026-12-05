// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useQuery } from "@tanstack/react-query";

import { getChart, type ChartRequest, type CombinedChartResult } from "@/shared/api/client";

export function useChart(request: ChartRequest | null) {
  return useQuery<CombinedChartResult, Error>({
    queryKey: ["chart", request],
    queryFn: () => getChart(request as ChartRequest),
    enabled: request != null,
  });
}
