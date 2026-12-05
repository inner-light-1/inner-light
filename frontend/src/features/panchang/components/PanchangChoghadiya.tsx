// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import type { ChoghadiyaPeriod } from "@/shared/api/types";

import { TermLabel } from "@/shared/components/TermLabel";

import { formatTimeWindow } from "@/features/panchang/lib/civilTime";

type PanchangChoghadiyaProps = {
  periods: ChoghadiyaPeriod[];
};

function SessionColumn({
  title,
  periods,
}: {
  title: string;
  periods: ChoghadiyaPeriod[];
}) {
  return (
    <div className="flex flex-col gap-2">
      <h4 className="font-mono text-label-sm uppercase tracking-wider text-secondary">{title}</h4>
      <ul className="flex flex-col border border-outline-variant">
        {periods.map((period) => (
          <li
            key={`${period.session}-${period.start}-${period.name}`}
            className="flex items-center justify-between gap-3 border-b border-outline-variant px-3 py-2 last:border-b-0"
          >
            <span className="text-body-md text-on-surface">
              <TermLabel type="choghadiya" value={period.name} />
            </span>
            <span className="font-mono text-body-sm text-secondary">
              {formatTimeWindow(period.start, period.end)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PanchangChoghadiya({ periods }: PanchangChoghadiyaProps) {
  const day = periods.filter((period) => period.session === "day");
  const night = periods.filter((period) => period.session === "night");

  return (
    <section
      aria-label="Choghadiya periods"
      className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-lowest p-6"
    >
      <div>
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
          Day and night windows
        </p>
        <h3 className="font-serif text-headline-sm text-on-surface">
          <TermLabel type="term" value="choghadiya" />
        </h3>
        <p className="mt-1 text-body-sm text-on-surface-variant">
          Eight daytime and eight nighttime periods for this date and place, from the same
          calculation as the rest of this page.
        </p>
        <Link href="/panchang/choghadiya" className="text-label-sm text-primary hover:text-primary-container">
          Open the full day and night tables
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <SessionColumn title="Day" periods={day} />
        <SessionColumn title="Night" periods={night} />
      </div>
    </section>
  );
}
