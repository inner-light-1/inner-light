// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { Skeleton } from "@/shared/components/Skeleton";

export function DashaLoadingSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-live="polite">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="border border-outline-variant bg-surface-container-lowest p-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-4 h-7 w-40" />
            <Skeleton className="mt-3 h-4 w-full" />
          </div>
        ))}
      </div>
      <div className="border border-outline-variant bg-surface-container-lowest p-6">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="mt-4 h-8 w-full" />
        <Skeleton className="mt-6 h-20 w-full" />
      </div>
      <div className="border border-outline-variant bg-surface-container-lowest p-6">
        <Skeleton className="h-48 w-full" />
      </div>
    </div>
  );
}
