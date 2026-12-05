// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { Skeleton } from "@/shared/components/Skeleton";

export function SynastryLoadingSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-live="polite">
      <div className="rounded-lg border border-outline-variant bg-surface-container-low p-6">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-6 w-28" />
        </div>
        <Skeleton className="mt-4 h-8 w-64" />
        <Skeleton className="mt-2 h-4 w-full max-w-xl" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={index}
            className="rounded-lg border border-outline-variant bg-surface-container-lowest p-6"
          >
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-3 h-7 w-48" />
            <Skeleton className="mt-2 h-4 w-64" />
            <div className="mt-4 grid grid-cols-3 gap-3">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={`story-${index}`}
            className="rounded-lg border border-outline-variant bg-surface-container-lowest p-4"
          >
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-4 h-10 w-20" />
            <Skeleton className="mt-3 h-4 w-full" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={`callout-${index}`}
            className="rounded-lg border border-outline-variant bg-surface-container-lowest p-6"
          >
            <Skeleton className="h-5 w-48" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-5/6" />
          </div>
        ))}
      </div>
      <div className="overflow-hidden rounded-lg border border-outline-variant">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="mt-1 h-48 w-full" />
      </div>
    </div>
  );
}
