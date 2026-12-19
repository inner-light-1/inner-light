// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ChoghadiyaPeriod } from "@/shared/api/types";

import { TermLabel } from "@/shared/components/TermLabel";

import { formatTimeWindow } from "@/features/panchang/lib/civilTime";
import { periodKey } from "@/features/choghadiya/lib/currentPeriod";
import {
  choghadiyaQuality,
  qualityLabel,
  qualityRowClass,
  qualitySurfaceClass,
} from "@/features/choghadiya/lib/quality";

type ChoghadiyaTablesProps = {
  periods: ChoghadiyaPeriod[];
  currentKey?: string | null;
};

function NowBadge({ current }: { current: boolean }) {
  return (
    <span
      className={`inline-flex min-h-[1.25rem] min-w-[2.25rem] shrink-0 items-center justify-center px-1.5 py-0.5 font-mono text-label-sm uppercase tracking-wider ${
        current ? "bg-primary text-on-primary" : "invisible"
      }`}
      aria-hidden={!current}
    >
      Now
    </span>
  );
}

function SessionTable({
  title,
  caption,
  periods,
  currentKey,
}: {
  title: string;
  caption: string;
  periods: ChoghadiyaPeriod[];
  currentKey?: string | null;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-4">
        <div className="min-w-0">
          <h3 className="font-serif text-headline-sm text-on-surface">{title}</h3>
          <p className="font-mono text-label-sm text-secondary">{caption}</p>
        </div>
        <span className="shrink-0 font-mono text-label-sm uppercase tracking-wider text-on-surface">
          {periods.length} windows
        </span>
      </div>

      <div className="sm:hidden">
        <ul className="divide-y divide-outline-variant rounded-lg border border-outline-variant bg-surface-container-lowest">
          {periods.map((period, index) => {
            const quality = choghadiyaQuality(period.name);
            const current = currentKey === periodKey(period);
            return (
              <li
                key={`${period.session}-${period.start}`}
                className={`flex flex-col gap-2 px-3 py-3 ${qualityRowClass(quality, current)}${current ? " is-live-period" : ""}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-label-sm text-secondary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <NowBadge current={current} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`inline-flex px-2 py-1 font-mono text-label-sm ${qualitySurfaceClass(quality)}`}>
                    <TermLabel type="choghadiya" value={period.name} />
                  </span>
                  <span className="text-body-sm text-on-surface-variant">{qualityLabel(quality)}</span>
                </div>
                <p className="font-mono text-body-md text-on-surface">
                  {formatTimeWindow(period.start, period.end)}
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="table-wrap table-wrap--fit hidden sm:block">
        <table className="w-full table-fixed text-left">
          <colgroup>
            <col className="w-12" />
            <col />
            <col className="w-[30%]" />
            <col className="w-[22%]" />
          </colgroup>
          <thead>
            <tr className="bg-surface-container-low font-mono text-label-sm uppercase tracking-wider text-secondary">
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Timing</th>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Quality</th>
            </tr>
          </thead>
          <tbody>
            {periods.map((period, index) => {
              const quality = choghadiyaQuality(period.name);
              const current = currentKey === periodKey(period);
              return (
                <tr
                  key={`${period.session}-${period.start}`}
                  className={`border-t border-outline-variant ${qualityRowClass(quality, current)}${current ? " is-live-period" : ""}`}
                >
                  <td className="px-3 py-3 font-mono text-body-md text-secondary">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td className="px-3 py-3 font-mono text-body-md text-on-surface">
                    <span className="flex flex-wrap items-center gap-2">
                      {formatTimeWindow(period.start, period.end)}
                      <NowBadge current={current} />
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span className={`inline-flex px-2 py-1 font-mono text-label-sm ${qualitySurfaceClass(quality)}`}>
                      <TermLabel type="choghadiya" value={period.name} />
                    </span>
                  </td>
                  <td className="px-3 py-3 text-body-md text-on-surface-variant">{qualityLabel(quality)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ChoghadiyaTables({ periods, currentKey }: ChoghadiyaTablesProps) {
  const day = periods.filter((period) => period.session === "day");
  const night = periods.filter((period) => period.session === "night");
  const dayCaption =
    day[0] && day[day.length - 1]
      ? `${formatTimeWindow(day[0].start, day[day.length - 1].end)}`
      : "Daytime windows";
  const nightCaption =
    night[0] && night[night.length - 1]
      ? `${formatTimeWindow(night[0].start, night[night.length - 1].end)}`
      : "Nighttime windows";

  return (
    <section
      aria-label="Day and night choghadiya tables"
      className="grid min-w-0 grid-cols-1 gap-8 xl:grid-cols-2"
    >
      <SessionTable title="Day choghadiya" caption={dayCaption} periods={day} currentKey={currentKey} />
      <SessionTable title="Night choghadiya" caption={nightCaption} periods={night} currentKey={currentKey} />
    </section>
  );
}
