// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { ChoghadiyaPeriod, PanchangResult } from "@/shared/api/types";
import { fetchPrebuiltAlmanacJson } from "@/features/panchang/lib/almanacClientData";
import { formatCivilClock, formatTimeWindow } from "@/features/panchang/lib/civilTime";
import { resolveLiveAlmanacToday } from "@/features/panchang/lib/liveAlmanacToday";

export type ChoghadiyaTodayRow = {
  slug: string;
  name: string;
  timezone: string;
  href: string;
  date: string;
  sunrise: string | null;
  firstAuspicious: string | null;
};

export type PanchangTodayRow = {
  slug: string;
  name: string;
  timezone: string;
  href: string;
  date: string;
  weekday: string | null;
  sunrise: string | null;
  rahu: string | null;
  yamaganda: string | null;
  gulika: string | null;
  abhijit: string | null;
};

function firstAuspiciousDaySlot(periods: ChoghadiyaPeriod[] | null): string | null {
  if (!periods?.length) return null;
  const day = periods.filter((period) => period.session === "day");
  const hit =
    day.find((period) => /^(amrit|shubh|labh)$/i.test(period.name)) ??
    periods.find((period) => /^(amrit|shubh|labh)$/i.test(period.name));
  return hit ? `${hit.name} ${formatTimeWindow(hit.start, hit.end)}` : null;
}

export function ChoghadiyaTodayTable({
  initialRows,
  caption,
}: {
  initialRows: ChoghadiyaTodayRow[];
  caption: string;
}) {
  const [rows, setRows] = useState(initialRows);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const stale = initialRows.filter((row) => resolveLiveAlmanacToday(row.timezone) !== row.date);
    if (stale.length === 0) return;

    void Promise.all(
      initialRows.map(async (row) => {
        const liveDate = resolveLiveAlmanacToday(row.timezone);
        if (liveDate === row.date) return row;
        const [panchang, periods] = await Promise.all([
          fetchPrebuiltAlmanacJson<PanchangResult>("panchang", row.slug, liveDate, controller.signal),
          fetchPrebuiltAlmanacJson<ChoghadiyaPeriod[]>(
            "choghadiya",
            row.slug,
            liveDate,
            controller.signal,
          ),
        ]);
        if (!panchang && !periods) return row;
        const dayStart = periods?.find((period) => period.session === "day")?.start;
        return {
          ...row,
          date: liveDate,
          sunrise: panchang?.sunrise
            ? formatCivilClock(panchang.sunrise)
            : dayStart
              ? formatCivilClock(dayStart)
              : row.sunrise,
          firstAuspicious: firstAuspiciousDaySlot(periods) ?? row.firstAuspicious,
        };
      }),
    )
      .then((nextRows) => {
        if (!cancelled) setRows(nextRows);
      })
      .catch(() => {
        // Keep SSR rows on abort or network failure.
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [initialRows]);

  if (!rows.length) return null;
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse text-left text-body-sm">
        <caption className="mb-2 text-left text-body-sm text-on-surface-variant">{caption}</caption>
        <thead>
          <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
            <th className="px-3 py-2">City</th>
            <th className="px-3 py-2">Local date</th>
            <th className="px-3 py-2">Sunrise</th>
            <th className="px-3 py-2">First Amrit / Shubh / Labh</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.slug} className="border-b border-outline-variant/70">
              <td className="px-3 py-2">
                <Link href={row.href} className="text-primary hover:text-primary-container">
                  {row.name}
                </Link>
              </td>
              <td className="px-3 py-2 font-mono text-label-sm">{row.date}</td>
              <td className="px-3 py-2 font-mono text-label-sm">{row.sunrise ?? "—"}</td>
              <td className="px-3 py-2 font-mono text-label-sm">{row.firstAuspicious ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function useLivePanchangRows(initialRows: PanchangTodayRow[]): PanchangTodayRow[] {
  const [rows, setRows] = useState(initialRows);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const stale = initialRows.filter((row) => resolveLiveAlmanacToday(row.timezone) !== row.date);
    if (stale.length === 0) return;

    void Promise.all(
      initialRows.map(async (row) => {
        const liveDate = resolveLiveAlmanacToday(row.timezone);
        if (liveDate === row.date) return row;
        const panchang = await fetchPrebuiltAlmanacJson<PanchangResult>(
          "panchang",
          row.slug,
          liveDate,
          controller.signal,
        );
        if (!panchang) return row;
        return {
          ...row,
          date: liveDate,
          weekday: panchang.vaara.name,
          sunrise: formatCivilClock(panchang.sunrise),
          rahu: formatTimeWindow(panchang.rahu_kaal.start, panchang.rahu_kaal.end),
          yamaganda: formatTimeWindow(panchang.yamaganda.start, panchang.yamaganda.end),
          gulika: formatTimeWindow(panchang.gulika.start, panchang.gulika.end),
          abhijit: formatTimeWindow(panchang.abhijit_muhurta.start, panchang.abhijit_muhurta.end),
        };
      }),
    )
      .then((nextRows) => {
        if (!cancelled) setRows(nextRows);
      })
      .catch(() => {
        // Keep SSR rows on abort or network failure.
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [initialRows]);

  return rows;
}

export function RahuKaalTodayTable({ initialRows }: { initialRows: PanchangTodayRow[] }) {
  const rows = useLivePanchangRows(initialRows);
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse text-left text-body-sm">
        <caption className="mb-2 text-left text-body-sm text-on-surface-variant">
          Today’s Rahu Kaal, Yamaganda and Gulika for indexable diaspora cities
        </caption>
        <thead>
          <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
            <th className="px-3 py-2">City</th>
            <th className="px-3 py-2">Local date</th>
            <th className="px-3 py-2">Weekday</th>
            <th className="px-3 py-2">Sunrise</th>
            <th className="px-3 py-2">Rahu Kaal</th>
            <th className="px-3 py-2">Yamaganda</th>
            <th className="px-3 py-2">Gulika</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.slug} className="border-b border-outline-variant/70">
              <td className="px-3 py-2">
                <Link href={row.href} className="text-primary hover:text-primary-container">
                  {row.name}
                </Link>
              </td>
              <td className="px-3 py-2 font-mono text-label-sm">{row.date}</td>
              <td className="px-3 py-2">{row.weekday ?? "—"}</td>
              <td className="px-3 py-2 font-mono text-label-sm">{row.sunrise ?? "—"}</td>
              <td className="px-3 py-2 font-mono text-label-sm">{row.rahu ?? "—"}</td>
              <td className="px-3 py-2 font-mono text-label-sm">{row.yamaganda ?? "—"}</td>
              <td className="px-3 py-2 font-mono text-label-sm">{row.gulika ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AbhijitTodayTable({ initialRows }: { initialRows: PanchangTodayRow[] }) {
  const rows = useLivePanchangRows(initialRows);
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse text-left text-body-sm">
        <caption className="mb-2 text-left text-body-sm text-on-surface-variant">
          Today’s Abhijit Muhurta for indexable diaspora cities
        </caption>
        <thead>
          <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
            <th className="px-3 py-2">City</th>
            <th className="px-3 py-2">Local date</th>
            <th className="px-3 py-2">Sunrise</th>
            <th className="px-3 py-2">Abhijit Muhurta</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.slug} className="border-b border-outline-variant/70">
              <td className="px-3 py-2">
                <Link href={row.href} className="text-primary hover:text-primary-container">
                  {row.name}
                </Link>
              </td>
              <td className="px-3 py-2 font-mono text-label-sm">{row.date}</td>
              <td className="px-3 py-2 font-mono text-label-sm">{row.sunrise ?? "—"}</td>
              <td className="px-3 py-2 font-mono text-label-sm">{row.abhijit ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
