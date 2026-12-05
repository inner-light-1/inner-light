// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

import { ApiError } from "@/shared/api/types";

function retryDelay(attemptIndex: number, error: Error): number {
  if (error instanceof ApiError && error.retryAfterSeconds != null) {
    return Math.min(error.retryAfterSeconds * 1000, 15_000);
  }
  // Network / 5xx: mild backoff (1s, 2s) — never the same pace as a tight loop.
  return Math.min(1000 * 2 ** attemptIndex, 4000);
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (failureCount, error) => {
              const status =
                error instanceof ApiError
                  ? error.status
                  : (error as { status?: number }).status;
              // Never auto-retry rate limits — user must opt in via Try again.
              if (status === 429) return false;
              return failureCount < 2;
            },
            retryDelay,
          },
        },
      }),
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
