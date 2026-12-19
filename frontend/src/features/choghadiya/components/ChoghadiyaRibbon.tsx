// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ChoghadiyaPeriod } from "@/shared/api/types";

import { TermLabel } from "@/shared/components/TermLabel";
import { resolveLabel } from "@/shared/i18n/labels";

import { durationMinutes, formatCivilClock, formatTimeWindow } from "@/features/panchang/lib/civilTime";
import { periodKey } from "@/features/choghadiya/lib/currentPeriod";
import { choghadiyaQuality, qualitySurfaceClass } from "@/features/choghadiya/lib/quality";

type ChoghadiyaRibbonProps = {
  periods: ChoghadiyaPeriod[];
  currentKey?: string | null;
  nowPct?: number | null;
};

export function ChoghadiyaRibbon({ periods, currentKey, nowPct }: ChoghadiyaRibbonProps) {
  const day = periods.filter((period) => period.session === "day");
  const night = periods.filter((period) => period.session === "night");
  const dayStart = day[0]?.start;
  const dayEnd = day[day.length - 1]?.end;
  const nightEnd = night[night.length - 1]?.end;

  return (
    <section
      aria-label="Day and night choghadiya ribbon"
      className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest p-6"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="font-serif text-headline-sm text-on-surface">Day and night sequence</h3>
        <span className="font-mono text-label-sm text-secondary">
          {day.length} day · {night.length} night
        </span>
      </div>
      <div className="relative pt-5">
        <div className="flex h-10 overflow-hidden rounded bg-surface-container">
          {periods.map((period) => {
            const quality = choghadiyaQuality(period.name);
            const current = currentKey === periodKey(period);
            return (
              <div
                key={`${period.session}-${period.start}-${period.name}`}
                className={`flex min-w-0 items-center justify-center overflow-hidden px-1 font-mono text-label-sm ${qualitySurfaceClass(quality)} ${current ? "is-live-period ring-1 ring-inset ring-primary" : ""}`}
                style={{ flexGrow: durationMinutes(period.start, period.end), flexBasis: 0 }}
                title={`${resolveLabel("choghadiya", period.name)?.transliteration ?? period.name} ${formatTimeWindow(period.start, period.end)}`}
              >
                <span className="truncate">
                  <TermLabel type="choghadiya" value={period.name} />
                </span>
              </div>
            );
          })}
        </div>
        {nowPct != null ? (
          <div
            className="pointer-events-none absolute inset-y-0 z-10"
            style={{ left: `${nowPct}%` }}
          >
            <div className="is-live-now h-full w-px bg-primary" />
            <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-full bg-primary px-1 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider text-on-primary">
              Now
            </span>
          </div>
        ) : null}
      </div>
      <div className="flex justify-between font-mono text-label-sm text-secondary">
        {dayStart ? <span>Day {formatCivilClock(dayStart)}</span> : <span />}
        {dayEnd ? <span className="hidden md:inline">Night begins {formatCivilClock(dayEnd)}</span> : null}
        {nightEnd ? <span>Night ends {formatCivilClock(nightEnd)}</span> : <span />}
      </div>
    </section>
  );
}
