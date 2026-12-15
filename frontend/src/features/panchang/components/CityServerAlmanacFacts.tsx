// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ChoghadiyaPeriod, PanchangResult } from "@/shared/api/types";
import type { AlmanacCity } from "@/shared/config/cities";
import { resolveLabel } from "@/shared/i18n/labels";

import type { CityDepthTables } from "@/features/panchang/lib/cityDepthTables";
import { cityDstNote } from "@/features/panchang/lib/cityDstNote";
import {
  formatCivilClock,
  formatTimeWindow,
} from "@/features/panchang/lib/civilTime";
import {
  formatCivilTimeShort,
  formatMinutesAsHours,
  type CityYearAlmanacStats,
} from "@/features/panchang/lib/cityYearAlmanacStats";

type CityServerAlmanacFactsProps = {
  current: "panchang" | "choghadiya";
  city: AlmanacCity;
  date: string;
  panchang?: PanchangResult | null;
  periods?: ChoghadiyaPeriod[] | null;
  stats?: CityYearAlmanacStats | null;
  tables?: CityDepthTables | null;
};

function limb(kind: "tithi" | "nakshatra" | "yoga" | "choghadiya", value: string): string {
  return resolveLabel(kind, value)?.transliteration ?? value;
}

function dayLengthMinutes(sunrise: string, sunset: string): number {
  const toMin = (t: string) => {
    const [h, m, s] = t.split(":").map(Number);
    return h * 60 + m + (s ?? 0) / 60;
  };
  return toMin(sunset) - toMin(sunrise);
}

/**
 * Server-rendered city-specific numbers for Googlebot (not client-only tables).
 * Text here also feeds check-city-depth-uniqueness shingle measurement.
 */
export function CityServerAlmanacFacts({
  current,
  city,
  date,
  panchang,
  periods,
  stats,
  tables,
}: CityServerAlmanacFactsProps) {
  const dayPeriods = (periods ?? panchang?.choghadiya ?? []).filter((p) => p.session === "day");
  const nightPeriods = (periods ?? panchang?.choghadiya ?? []).filter((p) => p.session === "night");
  const sunrise = panchang?.sunrise;
  const sunset = panchang?.sunset;
  const dayMins = sunrise && sunset ? dayLengthMinutes(sunrise, sunset) : null;
  const nightMins = dayMins != null ? 24 * 60 - dayMins : null;
  const shortSlot = stats ? stats.shortestDayMinutes / 8 : null;
  const longSlot = stats ? stats.longestDayMinutes / 8 : null;
  const shortNightSlot = stats ? (24 * 60 - stats.shortestDayMinutes) / 8 : null;
  const longNightSlot = stats ? (24 * 60 - stats.longestDayMinutes) / 8 : null;
  const dst = cityDstNote(city, date);
  const festivals = (tables?.festivals ?? []).slice(0, 3);
  const week = (tables?.forecast30 ?? tables?.week ?? []).slice(0, 7);

  return (
    <section className="max-w-3xl space-y-6 border border-outline-variant bg-surface-container-lowest p-5">
      <h2 className="font-serif text-title-lg text-on-surface">
        {current === "choghadiya" ? "Today’s Choghadiya facts" : "Today’s Panchang facts"} for{" "}
        {city.name}
      </h2>

      {sunrise && sunset && dayMins != null && nightMins != null ? (
        <div className="space-y-2 text-body-md text-on-surface-variant">
          <p>
            On {date} in {city.name} ({city.timezone}): sunrise {formatCivilClock(sunrise)}, sunset{" "}
            {formatCivilClock(sunset)}, day length {formatMinutesAsHours(dayMins)} (
            {Math.round(dayMins)} minutes), night length {formatMinutesAsHours(nightMins)} (
            {Math.round(nightMins)} minutes).
          </p>
          <p>
            Each daytime Choghadiya slot is {Math.round(dayMins / 8)} minutes today; each night
            slot is {Math.round(nightMins / 8)} minutes.
          </p>
        </div>
      ) : null}

      {stats && shortSlot != null && longSlot != null && shortNightSlot != null && longNightSlot != null ? (
        <div className="space-y-2 text-body-md text-on-surface-variant">
          <p>
            Across sampled {stats.year} days at this latitude, the shortest day is{" "}
            {formatMinutesAsHours(stats.shortestDayMinutes)} (day slot ≈ {Math.round(shortSlot)}{" "}
            min, night slot ≈ {Math.round(shortNightSlot)} min) and the longest day is{" "}
            {formatMinutesAsHours(stats.longestDayMinutes)} (day slot ≈ {Math.round(longSlot)} min,
            night slot ≈ {Math.round(longNightSlot)} min). Earliest sunrise{" "}
            {formatCivilTimeShort(stats.earliestSunrise)}; latest sunrise{" "}
            {formatCivilTimeShort(stats.latestSunrise)}.
          </p>
        </div>
      ) : null}

      <p className="text-body-md text-on-surface-variant">{dst}</p>

      {panchang ? (
        <div className="space-y-2 text-body-md text-on-surface-variant">
          <p>
            At local sunrise: Tithi {limb("tithi", panchang.tithi.name)}, Nakshatra{" "}
            {limb("nakshatra", panchang.nakshatra.name)}, Yoga {limb("yoga", panchang.yoga.name)}.
          </p>
          <p>
            Rahu Kaal {formatTimeWindow(panchang.rahu_kaal.start, panchang.rahu_kaal.end)}; Yamaganda{" "}
            {formatTimeWindow(panchang.yamaganda.start, panchang.yamaganda.end)}; Gulika{" "}
            {formatTimeWindow(panchang.gulika.start, panchang.gulika.end)}; Abhijit Muhurta{" "}
            {formatTimeWindow(panchang.abhijit_muhurta.start, panchang.abhijit_muhurta.end)}.
          </p>
        </div>
      ) : null}

      {dayPeriods.length > 0 ? (
        <div className="space-y-2">
          <h3 className="font-serif text-headline-sm text-on-surface">Day Choghadiya</h3>
          <ul className="space-y-1 text-body-sm text-on-surface-variant">
            {dayPeriods.map((p) => (
              <li key={`d-${p.start}`}>
                {limb("choghadiya", p.name)}: {formatTimeWindow(p.start, p.end)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {nightPeriods.length > 0 ? (
        <div className="space-y-2">
          <h3 className="font-serif text-headline-sm text-on-surface">Night Choghadiya</h3>
          <ul className="space-y-1 text-body-sm text-on-surface-variant">
            {nightPeriods.map((p) => (
              <li key={`n-${p.start}`}>
                {limb("choghadiya", p.name)}: {formatTimeWindow(p.start, p.end)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {festivals.length > 0 ? (
        <div className="space-y-2">
          <h3 className="font-serif text-headline-sm text-on-surface">Next festivals (local)</h3>
          <ul className="space-y-1 text-body-sm text-on-surface-variant">
            {festivals.map((f) => (
              <li key={f.title}>
                {f.title} on {f.date}: {f.window}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {week.length > 0 ? (
        <div className="space-y-2">
          <h3 className="font-serif text-headline-sm text-on-surface">
            7-day outlook — sunrise and first Amrit/Shubh
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-body-sm">
              <thead>
                <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
                  <th className="px-2 py-1">Date</th>
                  <th className="px-2 py-1">Sunrise</th>
                  <th className="px-2 py-1">First auspicious</th>
                </tr>
              </thead>
              <tbody>
                {week.map((row) => {
                  const first =
                    "dayChoghadiya" in row
                      ? String(row.dayChoghadiya).split(" · ")[0] || "—"
                      : "abhijit" in row
                        ? row.abhijit
                        : "—";
                  return (
                    <tr key={row.date} className="border-b border-outline-variant/70">
                      <td className="px-2 py-1 font-mono text-label-sm">{row.date}</td>
                      <td className="px-2 py-1 font-mono text-label-sm">{row.sunrise}</td>
                      <td className="px-2 py-1 text-on-surface-variant">{first}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  );
}
