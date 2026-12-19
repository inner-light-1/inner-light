// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect, useState } from "react";

import type { TimeWindow } from "@/shared/api/types";
import { resolveLabel } from "@/shared/i18n/labels";

import { TermLabel } from "@/shared/components/TermLabel";

import {
  civilDateInZone,
  formatTimeWindow,
  nowBarPercent,
  windowSegments,
} from "@/features/panchang/lib/civilTime";

type WindowKind = "rahu_kaal" | "yamaganda" | "gulika" | "abhijit_muhurta";

type WindowTone = "inauspicious" | "auspicious";

const WINDOWS: { kind: WindowKind; tone: WindowTone }[] = [
  { kind: "rahu_kaal", tone: "inauspicious" },
  { kind: "yamaganda", tone: "inauspicious" },
  { kind: "gulika", tone: "inauspicious" },
  { kind: "abhijit_muhurta", tone: "auspicious" },
];

type PanchangWindowsProps = {
  date: string;
  timezone: string;
  windows: Record<WindowKind, TimeWindow>;
  kinds?: WindowKind[];
};

function barClass(tone: WindowTone): string {
  return tone === "inauspicious" ? "bg-error-container" : "bg-tertiary-fixed";
}

export function PanchangWindows({ date, timezone, windows, kinds }: PanchangWindowsProps) {
  const [nowPct, setNowPct] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      setNowPct(civilDateInZone(timezone) === date ? nowBarPercent(timezone) : null);
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [date, timezone]);
  const shown = kinds ? WINDOWS.filter((item) => kinds.includes(item.kind)) : WINDOWS;
  const inauspicious = shown.filter((item) => item.tone === "inauspicious");
  const auspicious = shown.filter((item) => item.tone === "auspicious");

  return (
    <div className="flex flex-col gap-6">
      <section
        aria-label="Electional windows across the day"
        className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-lowest p-6"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
              Midnight to midnight
            </p>
            <h3 className="font-serif text-headline-sm text-on-surface">Daytime windows</h3>
          </div>
          <div className="flex flex-wrap gap-4 font-mono text-label-sm text-secondary">
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 bg-error-container" />
              Inauspicious
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 bg-tertiary-fixed" />
              Auspicious
            </span>
          </div>
        </div>
        <div className="relative">
          <div className="relative h-8 overflow-hidden rounded bg-surface-container">
            {shown.flatMap((item) =>
              windowSegments(windows[item.kind].start, windows[item.kind].end).map(
                (segment, index) => (
                  <div
                    key={`${item.kind}-${index}`}
                    title={`${resolveLabel("term", item.kind)?.transliteration ?? item.kind} ${formatTimeWindow(windows[item.kind].start, windows[item.kind].end)}`}
                    className={`absolute inset-y-0 ${barClass(item.tone)}`}
                    style={{ left: `${segment.startPct}%`, width: `${segment.widthPct}%` }}
                  />
                ),
              ),
            )}
            <div
              className={`is-live-now absolute inset-y-0 z-10 w-px bg-primary ${nowPct == null ? "opacity-0" : ""}`}
              style={{ left: `${nowPct ?? 0}%` }}
              aria-hidden={nowPct == null}
            />
          </div>
          <div className="mt-2 flex justify-between font-mono text-label-sm text-secondary">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>24:00</span>
          </div>
        </div>
      </section>

      <section
        aria-label="Auspicious and inauspicious windows"
        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
      >
        {inauspicious.length > 0 ? (
          <WindowTable
            title="Inauspicious windows"
            eyebrow="Avoidance"
            tone="inauspicious"
            rows={inauspicious.map((item) => ({
              kind: item.kind,
              window: windows[item.kind],
            }))}
          />
        ) : null}
        {auspicious.length > 0 ? (
          <WindowTable
            title="Auspicious windows"
            eyebrow="Propitious"
            tone="auspicious"
            rows={auspicious.map((item) => ({
              kind: item.kind,
              window: windows[item.kind],
            }))}
          />
        ) : null}
      </section>
    </div>
  );
}

function WindowTable({
  title,
  eyebrow,
  tone,
  rows,
}: {
  title: string;
  eyebrow: string;
  tone: WindowTone;
  rows: { kind: WindowKind; window: TimeWindow }[];
}) {
  const badgeClass =
    tone === "inauspicious"
      ? "bg-error-container text-on-error-container"
      : "bg-tertiary-fixed text-on-tertiary-fixed";
  const iconWrapClass =
    tone === "inauspicious" ? "bg-error-container text-on-error-container" : "bg-tertiary-fixed text-on-tertiary-fixed";

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-lowest p-6">
      <div className="flex items-center justify-between gap-3 border-b border-outline-variant pb-3">
        <div className="flex items-center gap-3">
          <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconWrapClass}`}>
            {tone === "inauspicious" ? (
              <span className="font-mono text-label-sm">!</span>
            ) : (
              <span className="font-mono text-label-sm">+</span>
            )}
          </span>
          <h3 className="font-serif text-headline-sm text-on-surface">{title}</h3>
        </div>
        <span className={`px-2 py-1 font-mono text-label-sm uppercase tracking-wider ${badgeClass}`}>
          {eyebrow}
        </span>
      </div>
      <table className="w-full text-left">
        <thead>
          <tr className="bg-surface-container-low font-mono text-label-sm uppercase tracking-wider text-secondary">
            <th className="px-3 py-2">Period</th>
            <th className="px-3 py-2 text-right">Timing</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.kind} className="border-t border-outline-variant">
              <td
                className={`px-3 py-3 text-body-md ${
                  row.kind === "rahu_kaal" || row.kind === "abhijit_muhurta"
                    ? "font-medium text-primary"
                    : "text-on-surface"
                }`}
              >
                <TermLabel type="term" value={row.kind} />
              </td>
              <td className="px-3 py-3 text-right font-mono text-body-md text-on-surface">
                {formatTimeWindow(row.window.start, row.window.end)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
