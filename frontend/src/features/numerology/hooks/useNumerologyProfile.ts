// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getNumerologyProfile,
  type NumerologyProfileRequest,
  type NumerologyProfileResult,
} from "@/shared/api/client";

export function useNumerologyProfile(request: NumerologyProfileRequest | null) {
  return useQuery<NumerologyProfileResult, Error>({
    queryKey: ["numerology-profile", request],
    queryFn: () => getNumerologyProfile(request as NumerologyProfileRequest),
    enabled: request != null,
  });
}
