// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import Link from "next/link";

import type { DashaPeriod, DashaTimeline } from "@/shared/api/types";
import { PeriodBar } from "@/shared/components/PeriodBar";
import { TermLabel } from "@/shared/components/TermLabel";
import { englishLabel } from "@/shared/i18n/labels";

import { AstroIcon } from "@/features/chart/components/AstroIcon";
import { findCurrentDasha, formatDashaRange } from "@/features/chart/lib/currentDasha";

function formatDay(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

function LordName({ lord, vedic }: { lord: string; vedic: boolean }) {
  return vedic ? <TermLabel type="planet" value={lord} /> : <>{englishLabel("planet", lord)}</>;
}

type DashaTimelinePanelProps = {
  timeline: DashaTimeline;
  vedic: boolean;
};

export function DashaTimelinePanel({ timeline, vedic }: DashaTimelinePanelProps) {
  const current = findCurrentDasha(timeline);
  const currentAntars: DashaPeriod[] = current?.mahadasha.antardasha ?? [];

  return (
    <div className="flex flex-col gap-4 border border-outline-variant bg-surface-container-lowest p-4 sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
            {vedic ? <TermLabel type="term" value="vimshottari" /> : "Planetary periods"}
          </p>
          <h3 className="font-serif text-title-lg text-on-surface">
            {vedic ? (
              <>
                <TermLabel type="term" value="mahadasha" /> sequence
              </>
            ) : (
              "Mahadasha sequence"
            )}
          </h3>
        </div>
        {current ? (
          <p className="font-mono text-body-sm text-primary">
            Current: <LordName lord={current.mahadasha.lord} vedic={vedic} />{" "}
            ({formatDashaRange(current.mahadasha.start, current.mahadasha.end)})
          </p>
        ) : null}
      </div>

      <PeriodBar
        segments={timeline.periods.map((period) => ({
          key: `${period.lord}-${period.start}`,
          label: <LordName lord={period.lord} vedic={vedic} />,
          title: `${period.lord} (${formatDashaRange(period.start, period.end)})`,
          fraction: period.duration_years,
          current:
            current?.mahadasha.lord === period.lord && current.mahadasha.start === period.start,
        }))}
      />

      <div className="flex justify-between font-mono text-label-sm text-secondary">
        <span>{timeline.periods[0] ? formatDay(timeline.periods[0].start) : null}</span>
        <span>
          {timeline.periods.length
            ? formatDay(timeline.periods[timeline.periods.length - 1].end)
            : null}
        </span>
      </div>

      {current ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1 bg-surface-container-low p-3">
            <span className="font-mono text-label-sm uppercase tracking-wider text-secondary">
              {vedic ? <TermLabel type="term" value="mahadasha" /> : "Major period"}
            </span>
            <span className="inline-flex items-center gap-2 font-mono text-body-md text-on-surface">
              <AstroIcon kind="planet" value={current.mahadasha.lord} size="sm" />
              <LordName lord={current.mahadasha.lord} vedic={vedic} />
            </span>
            <span className="font-mono text-body-sm text-on-surface-variant">
              {formatDay(current.mahadasha.start)} – {formatDay(current.mahadasha.end)}
            </span>
          </div>
          <div className="flex flex-col gap-1 bg-surface-container-low p-3">
            <span className="font-mono text-label-sm uppercase tracking-wider text-secondary">
              {vedic ? <TermLabel type="term" value="antardasha" /> : "Sub-period"}
            </span>
            {current.antardasha ? (
              <>
                <span className="inline-flex items-center gap-2 font-mono text-body-md text-on-surface">
                  <AstroIcon kind="planet" value={current.antardasha.lord} size="sm" />
                  <LordName lord={current.antardasha.lord} vedic={vedic} />
                </span>
                <span className="font-mono text-body-sm text-on-surface-variant">
                  {formatDay(current.antardasha.start)} – {formatDay(current.antardasha.end)}
                </span>
              </>
            ) : (
              <span className="text-body-sm text-on-surface-variant">Not in the current response.</span>
            )}
          </div>
        </div>
      ) : null}

      {currentAntars.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-surface-container-high font-mono text-label-sm uppercase text-on-surface-variant">
                <th className="px-3 py-2">Sub-period</th>
                <th className="px-3 py-2">Start</th>
                <th className="px-3 py-2">End</th>
              </tr>
            </thead>
            <tbody>
              {currentAntars.map((period) => {
                const active =
                  current?.antardasha?.lord === period.lord &&
                  current.antardasha.start === period.start;
                return (
                  <tr
                    key={`${period.lord}-${period.start}`}
                    className={`border-t border-outline-variant font-mono text-body-md ${
                      active ? "bg-surface-container-low" : ""
                    }`}
                  >
                    <td className="px-3 py-2 text-on-surface">
                      <span className="inline-flex items-center gap-2">
                        <AstroIcon kind="planet" value={period.lord} size="sm" />
                        <LordName lord={period.lord} vedic={vedic} />
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-on-surface">{formatDay(period.start)}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-on-surface">{formatDay(period.end)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      <Link href="/astrology/dasha" className="text-label-sm text-primary hover:text-primary-container">
        Open the full Vimshottari timeline
      </Link>
    </div>
  );
}
