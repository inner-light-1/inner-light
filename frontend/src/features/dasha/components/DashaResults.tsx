// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useMemo, useState } from "react";

import type { DashaPeriod, DashaTimeline, KundliResult } from "@/shared/api/types";
import { PeriodBar } from "@/shared/components/PeriodBar";
import { TermLabel } from "@/shared/components/TermLabel";

import type { BirthFormValue } from "@/features/chart/components/BirthDetailsFields";
import { findCurrentDasha, formatDashaRange } from "@/features/chart/lib/currentDasha";
import { DashaLord, statusClass, statusLabel } from "@/features/dasha/components/DashaLord";
import { DashaProfile } from "@/features/dasha/components/DashaProfile";
import {
  dignityLabel,
  elapsedPercent,
  formatDashaDay,
  formatPeriodSpan,
  formatWholeDays,
  grahaForLord,
  periodStatus,
} from "@/features/dasha/lib/dashaDisplay";

type DashaResultsProps = {
  form: BirthFormValue;
  timeline: DashaTimeline;
  kundli?: KundliResult | null;
};

function periodKey(period: DashaPeriod): string {
  return `${period.lord}-${period.start}`;
}

export function DashaResults({ form, timeline, kundli }: DashaResultsProps) {
  const current = findCurrentDasha(timeline);
  const moon = kundli?.grahas.find((graha) => graha.name === "Moon");
  const first = timeline.periods[0];
  const antars = current?.mahadasha.antardasha ?? [];
  const pratys = current?.antardasha?.pratyantardasha ?? [];
  const [expanded, setExpanded] = useState<string | null>(
    current ? periodKey(current.mahadasha) : null,
  );

  const spanLabel = useMemo(() => {
    if (!timeline.periods.length) return "";
    const start = timeline.periods[0].start;
    const end = timeline.periods[timeline.periods.length - 1].end;
    return `${new Date(start).getUTCFullYear()} – ${new Date(end).getUTCFullYear()}`;
  }, [timeline.periods]);

  return (
    <div className="flex flex-col gap-8">
      <DashaProfile form={form} moon={moon} current={current} firstPeriod={first} />

      <section className="flex flex-col gap-4 border border-outline-variant bg-surface-container-lowest p-4 sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
              <TermLabel type="term" value="vimshottari" /> sequence
            </p>
            <h2 className="font-serif text-headline-md text-on-surface">
              120-year <TermLabel type="term" value="mahadasha" /> spectrum
              {spanLabel ? ` (${spanLabel})` : ""}
            </h2>
          </div>
          <p className="font-mono text-body-sm text-on-surface-variant">
            Width is the classical span of each lord (7–20 years).
          </p>
        </div>

        <PeriodBar
          segments={timeline.periods.map((period) => ({
            key: periodKey(period),
            label: <TermLabel type="planet" value={period.lord} />,
            title: `${period.lord} (${formatDashaRange(period.start, period.end)})`,
            fraction: period.duration_years,
            current: current ? periodKey(current.mahadasha) === periodKey(period) : false,
          }))}
        />

        <div className="flex justify-between font-mono text-label-sm text-secondary">
          <span>{first ? formatDashaDay(first.start) : null}</span>
          <span>
            {timeline.periods.length
              ? formatDashaDay(timeline.periods[timeline.periods.length - 1].end)
              : null}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-9">
          {timeline.periods.map((period) => {
            const status = periodStatus(period);
            return (
              <div
                key={periodKey(period)}
                className={`flex flex-col gap-1 p-3 ${status === "current"
                    ? "border border-primary bg-surface-container-low"
                    : "bg-surface-container-low"
                  }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <DashaLord lord={period.lord} />
                </div>
                <span className="font-mono text-label-sm text-on-surface-variant">
                  {formatDashaRange(period.start, period.end)}
                </span>
                <span className={statusClass(status)}>{statusLabel(status)}</span>
              </div>
            );
          })}
        </div>
      </section>

      {current && antars.length > 0 ? (
        <section className="flex flex-col gap-4 border border-outline-variant bg-surface-container-lowest p-4 sm:p-6">
          <div>
            <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
              <TermLabel type="term" value="antardasha" /> inside the current{" "}
              <TermLabel type="term" value="mahadasha" />
            </p>
            <h2 className="font-serif text-headline-md text-on-surface">
              <DashaLord lord={current.mahadasha.lord} />{" "}
              <span className="text-on-surface-variant">
                ({formatDashaDay(current.mahadasha.start)} – {formatDashaDay(current.mahadasha.end)})
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-9">
            {antars.map((period) => {
              const status = periodStatus(period);
              const active = status === "current";
              return (
                <div
                  key={periodKey(period)}
                  className={`flex flex-col gap-1 p-3 ${active ? "bg-primary text-on-primary" : "bg-surface-container-low"
                    }`}
                >
                  <span
                    className={`font-mono text-label-sm uppercase tracking-wider ${active ? "text-on-primary" : "text-secondary"
                      }`}
                  >
                    <TermLabel type="planet" value={current.mahadasha.lord} /> /{" "}
                    <TermLabel type="planet" value={period.lord} />
                  </span>
                  <span className={`font-mono text-body-sm ${active ? "text-on-primary" : "text-on-surface"}`}>
                    {formatDashaDay(period.start)} – {formatDashaDay(period.end)}
                  </span>
                  {active ? (
                    <div className="mt-1 h-1.5 overflow-hidden rounded bg-primary-container">
                      <div
                        className="h-full bg-on-primary"
                        style={{ width: `${elapsedPercent(period)}%` }}
                      />
                    </div>
                  ) : null}
                  <span
                    className={`font-mono text-label-sm ${active ? "text-on-primary" : "text-on-surface-variant"}`}
                  >
                    {formatPeriodSpan(period)}
                    {active ? ` · ${Math.round(elapsedPercent(period))}% elapsed` : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {current?.antardasha && pratys.length > 0 ? (
        <section className="flex flex-col gap-4 border border-outline-variant bg-surface-container-lowest p-4 sm:p-6">
          <div>
            <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
              <TermLabel type="term" value="pratyantardasha" />
            </p>
            <h2 className="font-serif text-headline-md text-on-surface">
              <TermLabel type="planet" value={current.mahadasha.lord} /> —{" "}
              <TermLabel type="planet" value={current.antardasha.lord} /> subdivisions
            </h2>
            <p className="mt-1 text-body-sm text-on-surface-variant">
              {formatDashaDay(current.antardasha.start)} – {formatDashaDay(current.antardasha.end)}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-surface-container-high font-mono text-label-sm uppercase text-on-surface-variant">
                  <th className="px-3 py-2">Sub-lord</th>
                  <th className="px-3 py-2">Start</th>
                  <th className="px-3 py-2">End</th>
                  <th className="px-3 py-2">Duration</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {pratys.map((period) => {
                  const status = periodStatus(period);
                  return (
                    <tr
                      key={periodKey(period)}
                      className={`border-t border-outline-variant font-mono text-body-md ${status === "current" ? "bg-surface-container-low" : ""
                        }`}
                    >
                      <td className="px-3 py-2 text-on-surface">
                        <DashaLord lord={period.lord} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-on-surface">
                        {formatDashaDay(period.start)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-on-surface">
                        {formatDashaDay(period.end)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-on-surface">
                        {formatWholeDays(period.start, period.end)}
                      </td>
                      <td className="px-3 py-2">
                        <span className={statusClass(status)}>{statusLabel(status)}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <section className="flex flex-col gap-4 border border-outline-variant bg-surface-container-lowest p-4 sm:p-6">
        <div>
          <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
            Full sequence
          </p>
          <h2 className="font-serif text-headline-md text-on-surface">
            <TermLabel type="term" value="mahadasha" /> table
          </h2>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            Expand a row for its Antardashas. House and dignity come from the natal Kundli when
            birth time is known — not from the dasha engine.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-surface-container-high font-mono text-label-sm uppercase text-on-surface-variant">
                <th className="px-3 py-2">Graha</th>
                <th className="px-3 py-2">Span</th>
                <th className="px-3 py-2">Start</th>
                <th className="px-3 py-2">End</th>
                <th className="px-3 py-2">House / dignity</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {timeline.periods.map((period) => {
                const status = periodStatus(period);
                const graha = grahaForLord(kundli?.grahas, period.lord);
                const open = expanded === periodKey(period);
                const dignity = dignityLabel(graha?.dignity);
                return (
                  <PeriodRows
                    key={periodKey(period)}
                    period={period}
                    status={status}
                    house={graha?.house ?? null}
                    dignity={dignity}
                    open={open}
                    onToggle={() => setExpanded(open ? null : periodKey(period))}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function PeriodRows({
  period,
  status,
  house,
  dignity,
  open,
  onToggle,
}: {
  period: DashaPeriod;
  status: ReturnType<typeof periodStatus>;
  house: number | null;
  dignity: string | null;
  open: boolean;
  onToggle: () => void;
}) {
  const antars = period.antardasha ?? [];
  return (
    <>
      <tr
        className={`border-t border-outline-variant font-mono text-body-md ${status === "current" ? "bg-surface-container-low" : ""
          }`}
      >
        <td className="px-3 py-2 text-on-surface">
          <button type="button" className="text-left" onClick={onToggle}>
            <DashaLord lord={period.lord} />
            {antars.length > 0 ? (
              <span className="ml-2 font-mono text-label-sm text-secondary">
                {open ? "Hide sub-periods" : "Show sub-periods"}
              </span>
            ) : null}
          </button>
        </td>
        <td className="whitespace-nowrap px-3 py-2 text-on-surface">{formatPeriodSpan(period)}</td>
        <td className="whitespace-nowrap px-3 py-2 text-on-surface">{formatDashaDay(period.start)}</td>
        <td className="whitespace-nowrap px-3 py-2 text-on-surface">{formatDashaDay(period.end)}</td>
        <td className="px-3 py-2 text-on-surface">
          {house != null ? `House ${house}` : "—"}
          {dignity ? ` · ${dignity}` : ""}
        </td>
        <td className="px-3 py-2">
          <span className={statusClass(status)}>{statusLabel(status)}</span>
        </td>
      </tr>
      {open
        ? antars.map((antar) => {
          const antarStatus = periodStatus(antar);
          return (
            <tr
              key={periodKey(antar)}
              className="border-t border-outline-variant bg-surface-container-lowest font-mono text-body-md"
            >
              <td className="px-3 py-2 pl-8 text-on-surface">
                <DashaLord lord={antar.lord} />
              </td>
              <td className="whitespace-nowrap px-3 py-2 text-on-surface">
                {formatPeriodSpan(antar)}
              </td>
              <td className="whitespace-nowrap px-3 py-2 text-on-surface">
                {formatDashaDay(antar.start)}
              </td>
              <td className="whitespace-nowrap px-3 py-2 text-on-surface">
                {formatDashaDay(antar.end)}
              </td>
              <td className="px-3 py-2 text-on-surface-variant">Antardasha</td>
              <td className="px-3 py-2">
                <span className={statusClass(antarStatus)}>{statusLabel(antarStatus)}</span>
              </td>
            </tr>
          );
        })
        : null}
    </>
  );
}
