// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { formatAbsoluteDms, formatDegreeInSign } from "@/features/chart/lib/formatDegree";
import { RAHU_KAAL_HREF } from "@/features/marketing/lib/nav";
import { formatTimeWindow } from "@/features/panchang/lib/civilTime";
import { degreeInSign, nakshatraFromSidereal, signFromSidereal } from "@/features/sky/lib/fromLongitude";
import { formatSkyDate } from "@/features/sky/lib/today";
import type { TodaysSkyState } from "@/features/sky/lib/todaySky";
import type { PanchangResult, PlanetaryPositions } from "@/shared/api/types";
import { TermLabel } from "@/shared/components/TermLabel";
import { englishLabel } from "@/shared/i18n/labels";

type HomeLiveSkyPanelProps = {
  sky: TodaysSkyState;
  delhiPanchang: PanchangResult | null;
};

type BodyRow = {
  label: string;
  placement: string;
};

function formatBody(
  positions: PlanetaryPositions,
  key: "rahu" | "ketu" | "jupiter" | "saturn",
  label: string,
): BodyRow {
  const sidereal = positions[key].sidereal;
  const sign = signFromSidereal(sidereal);
  return {
    label,
    placement: `${englishLabel("sign", sign)} ${formatDegreeInSign(degreeInSign(sidereal))}`,
  };
}

export function HomeLiveSkyPanel({ sky, delhiPanchang }: HomeLiveSkyPanelProps) {
  if (sky.status === "error") {
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-6 shadow-sm">
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Today’s sky</p>
        <p className="mt-3 text-body-md text-on-surface-variant">{sky.message}</p>
      </div>
    );
  }

  const { positions, date } = sky;
  const moonSidereal = positions.moon.sidereal;
  const sunSidereal = positions.sun.sidereal;
  const sunTropical = positions.sun.tropical;
  const moonTropical = positions.moon.tropical;
  const moonNak = nakshatraFromSidereal(moonSidereal);
  const sunNak = nakshatraFromSidereal(sunSidereal);
  const rows = [
    formatBody(positions, "rahu", "Rahu"),
    formatBody(positions, "ketu", "Ketu"),
    formatBody(positions, "jupiter", "Jupiter (Guru)"),
    formatBody(positions, "saturn", "Saturn (Shani)"),
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-xl border border-surface-container-highest bg-surface-container-lowest p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-surface-container pb-3">
          <div>
            <p className="font-mono text-label-sm uppercase tracking-wider text-on-surface">
              Today’s sky
            </p>
            <p className="mt-0.5 font-mono text-body-sm text-secondary">
              Noon UTC · {formatSkyDate(date)}
            </p>
          </div>
          <span className="shrink-0 font-mono text-body-sm text-secondary">
            Lahiri {formatAbsoluteDms(positions.lahiri_ayanamsha)}
          </span>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-surface-container-low p-3">
            <div className="font-mono text-label-sm uppercase tracking-wider text-secondary">
              Surya (Sun)
            </div>
            <div className="mt-0.5 font-serif text-headline-sm text-on-surface">
              {englishLabel("sign", signFromSidereal(sunTropical))}{" "}
              {formatDegreeInSign(degreeInSign(sunTropical))}
            </div>
            <div className="mt-0.5 font-mono text-body-sm text-on-surface-variant">
              Tropical
            </div>
            <div className="mt-1 text-body-sm text-on-surface-variant">
              Sidereal · {englishLabel("sign", signFromSidereal(sunSidereal))}{" "}
              {formatDegreeInSign(degreeInSign(sunSidereal))}
            </div>
            <div className="mt-0.5 text-body-sm text-primary">
              <TermLabel type="nakshatra" value={sunNak.key} /> · Pada {sunNak.pada}
            </div>
          </div>
          <div className="rounded-lg bg-surface-container-low p-3">
            <div className="font-mono text-label-sm uppercase tracking-wider text-secondary">
              Chandra (Moon)
            </div>
            <div className="mt-0.5 font-serif text-headline-sm text-on-surface">
              {englishLabel("sign", signFromSidereal(moonTropical))}{" "}
              {formatDegreeInSign(degreeInSign(moonTropical))}
            </div>
            <div className="mt-0.5 font-mono text-body-sm text-on-surface-variant">
              Tropical
            </div>
            <div className="mt-1 text-body-sm text-on-surface-variant">
              Sidereal · {englishLabel("sign", signFromSidereal(moonSidereal))}{" "}
              {formatDegreeInSign(degreeInSign(moonSidereal))}
            </div>
            <div className="mt-0.5 text-body-sm text-tertiary">
              <TermLabel type="nakshatra" value={moonNak.key} /> · Pada {moonNak.pada}
            </div>
          </div>
        </div>

        <div className="mb-4 font-mono text-body-sm">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex justify-between gap-3 border-b border-surface-container-low py-1.5 last:border-b-0"
            >
              <span className="text-on-surface-variant">{row.label}</span>
              <span className="text-right font-medium text-on-surface">{row.placement}</span>
            </div>
          ))}
        </div>

        <Link
          href="/astrology/birth-chart#todays-sky"
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-surface-container-low py-2 text-sm font-medium text-primary transition-colors hover:bg-surface-container"
        >
          Full nine-body positions
          <span aria-hidden>→</span>
        </Link>
      </div>

      {delhiPanchang ? (
        <Link
          href={RAHU_KAAL_HREF}
          className="flex items-center justify-between gap-3 rounded-xl border border-surface-container-highest bg-surface-container-low p-4 transition-colors hover:border-primary hover:bg-surface-container"
        >
          <div>
            <div className="font-serif text-title-lg text-on-surface">Rahu Kaal today</div>
            <div className="mt-0.5 font-mono text-body-sm text-on-surface-variant">
              Delhi · {formatTimeWindow(delhiPanchang.rahu_kaal.start, delhiPanchang.rahu_kaal.end)}
            </div>
          </div>
          <span className="shrink-0 rounded bg-surface-container-highest px-2 py-1 font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
            Inauspicious window
          </span>
        </Link>
      ) : (
        <Link
          href={RAHU_KAAL_HREF}
          className="flex items-center justify-between gap-3 rounded-xl border border-surface-container-highest bg-surface-container-low p-4 transition-colors hover:border-primary"
        >
          <div>
            <div className="font-serif text-title-lg text-on-surface">Rahu Kaal calculator</div>
            <div className="mt-0.5 font-mono text-body-sm text-on-surface-variant">
              Local sunrise window for your place
            </div>
          </div>
          <span className="text-sm font-medium text-primary">Open →</span>
        </Link>
      )}
    </div>
  );
}
