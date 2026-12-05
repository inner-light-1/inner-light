// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

type SkeletonProps = {
  className?: string;
};

const shimmer =
  "relative overflow-hidden rounded bg-primary/10 before:absolute before:inset-0 before:-translate-x-full before:animate-[skeleton-shimmer_1.4s_ease_infinite] before:bg-gradient-to-r before:from-transparent before:via-primary/15 before:to-transparent motion-reduce:before:animate-none";

export function Skeleton({ className = "" }: SkeletonProps) {
  return <div className={`${shimmer} ${className}`} aria-hidden />;
}

export function SkeletonHeading({ className = "" }: SkeletonProps) {
  return <Skeleton className={`h-10 w-3/4 max-w-xl ${className}`} />;
}

export function SkeletonChip({ className = "" }: SkeletonProps) {
  return <Skeleton className={`h-7 w-24 ${className}`} />;
}

export function SkeletonCard({ className = "" }: SkeletonProps) {
  return <Skeleton className={`h-40 w-full ${className}`} />;
}

export function SkeletonParagraph({ lines = 3 }: { lines?: number }) {
  return (
    <div className="flex flex-col gap-2" aria-hidden>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          className={`h-4 ${index === lines - 1 ? "w-2/3" : "w-full"}`}
        />
      ))}
    </div>
  );
}

export function SkeletonTableRows({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="flex flex-col gap-2" aria-hidden>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {Array.from({ length: cols }, (_, col) => (
            <Skeleton key={col} className="h-8 w-full" />
          ))}
        </div>
      ))}
    </div>
  );
}
