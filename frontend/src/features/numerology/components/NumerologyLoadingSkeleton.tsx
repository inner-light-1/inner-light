// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { Skeleton } from "@/shared/components/Skeleton";

export function NumerologyLoadingSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-live="polite">
      <div className="rounded-lg border border-outline-variant bg-surface-container-low p-6">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-6 w-28" />
        </div>
        <Skeleton className="mt-4 h-8 w-64" />
        <Skeleton className="mt-2 h-4 w-full max-w-xl" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="rounded-lg border border-outline-variant bg-surface-container-lowest p-4"
          >
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-4 h-10 w-16" />
            <Skeleton className="mt-2 h-3 w-full" />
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
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-6 lg:col-span-8">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-3 h-8 w-full" />
          <Skeleton className="mt-4 h-24 w-full" />
        </div>
        <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-6 lg:col-span-4">
          <Skeleton className="h-4 w-28" />
          <div className="mt-4 grid aspect-square max-w-sm grid-cols-3 gap-1">
            {Array.from({ length: 9 }, (_, index) => (
              <div key={`lo-shu-${index}`} className="border border-outline-variant p-3">
                <Skeleton className="mx-auto h-3 w-8" />
                <Skeleton className="mx-auto mt-2 h-6 w-10" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={`cycle-${index}`}
            className="rounded-lg border border-outline-variant bg-surface-container-lowest p-4"
          >
            <Skeleton className="h-3 w-28" />
            <Skeleton className="mt-4 h-8 w-12" />
          </div>
        ))}
      </div>
    </div>
  );
}
