// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useQuery } from "@tanstack/react-query";

import { getDasha, type BirthEventRequest, type DashaTimeline } from "@/shared/api/client";

export function useDasha(request: BirthEventRequest | null) {
  return useQuery<DashaTimeline, Error>({
    queryKey: ["dasha", request],
    queryFn: () => getDasha(request as BirthEventRequest),
    enabled: request != null,
  });
}
