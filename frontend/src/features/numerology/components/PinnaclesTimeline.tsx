// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { PinnaclePeriod } from "@/shared/api/types";
import { PeriodBar } from "@/shared/components/PeriodBar";

import { formatIsoDate } from "@/features/panchang/lib/civilTime";
import {
  PINNACLE_LABELS,
  PINNACLE_PHASES,
  ageOnIsoDate,
  formatPinnacleAges,
  pinnacleBarFractions,
  pinnacleContainsAge,
} from "@/features/numerology/lib/pinnacles";
import { formatMaster } from "@/features/numerology/lib/formatNumber";
import { pinnacleSense } from "@/features/numerology/lib/numberMeanings";

type PinnaclesTimelineProps = {
  pinnacles: PinnaclePeriod[];
  challenges?: number[];
  birthDate: string;
  onDate: string;
};

export function PinnaclesTimeline({
  pinnacles,
  challenges = [],
  birthDate,
  onDate,
}: PinnaclesTimelineProps) {
  const age = ageOnIsoDate(birthDate, onDate);
  const fractions = pinnacleBarFractions(pinnacles);
  const currentIndex = pinnacles.findIndex((period) => pinnacleContainsAge(period, age));
  const current = currentIndex >= 0 ? pinnacles[currentIndex] : undefined;
  const last = pinnacles[pinnacles.length - 1];

  return (
    <div className="flex flex-col gap-4 border border-outline-variant bg-surface-container-lowest p-4 sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
            From the birth date
          </p>
          <h3 className="font-serif text-title-lg text-on-surface">Four pinnacles and challenges</h3>
        </div>
        {current ? (
          <p className="font-mono text-body-sm text-primary">
            At {formatIsoDate(onDate)}: {PINNACLE_LABELS[currentIndex] ?? "Pinnacle"} {current.number}{" "}
            ({formatPinnacleAges(current)})
          </p>
        ) : null}
      </div>

      <p className="text-body-sm text-on-surface-variant">
        Four periods from the birth date. Each pinnacle is the reduced sum of a month, day, and year
        pair. Each challenge is the absolute difference of the same pair, reduced without master
        numbers. 0 means no remaining challenge in that pair.
      </p>

      <PeriodBar
        segments={pinnacles.map((period, index) => ({
          key: `${period.number}-${period.start_age}`,
          label: String(period.number),
          title: `${PINNACLE_LABELS[index] ?? `Pinnacle ${index + 1}`} ${period.number} · ages ${formatPinnacleAges(period)}`,
          fraction: fractions[index] ?? 1,
          current: index === currentIndex,
        }))}
      />

      <div className="flex justify-between font-mono text-label-sm text-secondary">
        <span>Age 0</span>
        <span>{last ? (last.end_age == null ? `Age ${last.start_age}+` : `Age ${last.end_age}`) : null}</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-surface-container-high font-mono text-label-sm uppercase text-on-surface-variant">
              <th className="px-3 py-2">Period</th>
              <th className="px-3 py-2">Ages</th>
              <th className="px-3 py-2">Pinnacle</th>
              <th className="px-3 py-2">Challenge</th>
              <th className="px-3 py-2">Traditional tone</th>
            </tr>
          </thead>
          <tbody>
            {pinnacles.map((period, index) => {
              const active = index === currentIndex;
              return (
                <tr
                  key={`${period.number}-${period.start_age}`}
                  className={`border-t border-outline-variant font-mono text-body-md ${
                    active ? "bg-surface-container-low" : ""
                  }`}
                >
                  <td className="px-3 py-2 text-on-surface">
                    {PINNACLE_LABELS[index] ?? `Pinnacle ${index + 1}`}
                    {PINNACLE_PHASES[index] ? (
                      <span className="block text-body-sm text-on-surface-variant">
                        {PINNACLE_PHASES[index]}
                      </span>
                    ) : null}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-on-surface">
                    {formatPinnacleAges(period)}
                  </td>
                  <td className="px-3 py-2 font-serif text-on-surface">
                    {formatMaster(period.number)}
                  </td>
                  <td className="px-3 py-2 text-on-surface">
                    {challenges[index] == null ? "—" : challenges[index]}
                  </td>
                  <td className="px-3 py-2 text-body-md text-on-surface-variant">
                    {pinnacleSense(period.number)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
