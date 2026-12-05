// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { Skeleton } from "@/shared/components/Skeleton";

export function ChoghadiyaLoadingSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-live="polite">
      <div className="border border-outline-variant bg-surface-container-low p-6">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-8 w-64" />
        <Skeleton className="mt-2 h-4 w-80" />
      </div>
      <div className="border border-outline-variant bg-surface-container-lowest p-6">
        <Skeleton className="h-8 w-full" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div key={index} className="border border-outline-variant bg-surface-container-lowest p-4">
            <Skeleton className="h-5 w-48" />
            {Array.from({ length: 8 }, (_, row) => (
              <Skeleton key={row} className="mt-3 h-6 w-full" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
