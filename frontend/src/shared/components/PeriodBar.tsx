// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

const SEGMENT_TONES = [
  "bg-secondary-container",
  "bg-error-container",
  "bg-surface-container-highest",
  "bg-tertiary-fixed",
  "bg-secondary",
  "bg-tertiary-fixed-dim",
  "bg-surface-container-high",
  "bg-secondary-container",
  "bg-tertiary-container",
] as const;

export type PeriodBarSegment = {
  key: string;
  label: ReactNode;
  title?: string;
  fraction: number;
  current?: boolean;
};

export function PeriodBar({ segments }: { segments: PeriodBarSegment[] }) {
  const total = segments.reduce((sum, segment) => sum + segment.fraction, 0) || 1;
  return (
    <div className="flex h-8 overflow-hidden rounded bg-surface-container">
      {segments.map((segment, index) => (
        <div
          key={segment.key}
          title={segment.title}
          className={`flex h-full items-center justify-center overflow-hidden ${
            segment.current ? "bg-primary-container" : SEGMENT_TONES[index % SEGMENT_TONES.length]
          }`}
          style={{ width: `${(segment.fraction / total) * 100}%` }}
        >
          <span
            className={`px-1 font-mono text-label-sm ${
              segment.current ? "text-on-primary-container" : "text-on-surface"
            }`}
          >
            {segment.label}
          </span>
        </div>
      ))}
    </div>
  );
}
