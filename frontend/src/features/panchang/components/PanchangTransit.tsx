// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { PanchangResult } from "@/shared/api/types";

import { formatCivilClock } from "@/features/panchang/lib/civilTime";

type PanchangTransitProps = {
  panchang: PanchangResult;
};

function Stat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border border-outline-variant bg-surface-container-low p-3">
      <span className="block font-mono text-label-sm uppercase tracking-wider text-secondary">
        {label}
      </span>
      <span className="mt-1 block font-mono text-title-lg text-on-surface">{value}</span>
    </div>
  );
}

export function PanchangTransit({ panchang }: PanchangTransitProps) {
  return (
    <section
      aria-label="Sunrise, sunset, moonrise, and moonset"
      className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-low p-6"
    >
      <div>
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
          Horizon crossings
        </p>
        <h2 className="font-serif text-headline-md text-on-surface">Daylight and moonrise</h2>
      </div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="grid w-full grid-cols-2 gap-2 lg:w-1/3">
          <Stat label="Sunrise" value={formatCivilClock(panchang.sunrise)} />
          <Stat label="Sunset" value={formatCivilClock(panchang.sunset)} />
          <Stat label="Moonrise" value={formatCivilClock(panchang.moonrise)} />
          <Stat label="Moonset" value={formatCivilClock(panchang.moonset)} />
        </div>
        <div className="w-full lg:w-2/3">
          <svg className="h-36 w-full" viewBox="0 0 700 140" preserveAspectRatio="none" aria-hidden>
            <line
              className="text-outline-variant"
              stroke="currentColor"
              strokeDasharray="4 4"
              strokeWidth="2"
              x1="20"
              x2="680"
              y1="110"
              y2="110"
            />
            <path
              className="text-primary-fixed-dim"
              d="M 40 110 Q 350 -10 660 110"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="text-primary"
              d="M 40 110 Q 350 -10 660 110 L 660 110 L 40 110 Z"
              fill="currentColor"
              opacity="0.08"
            />
            <text className="fill-secondary font-mono text-label-sm" x="24" y="126">
              {`Sunrise ${formatCivilClock(panchang.sunrise)}`}
            </text>
            <text className="fill-secondary font-mono text-label-sm" x="430" y="126">
              {`Sunset ${formatCivilClock(panchang.sunset)}`}
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
}
