// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { formatAbsoluteDms, formatDegreeInSign } from "@/features/chart/lib/formatDegree";
import { degreeInSign, nakshatraFromSidereal, signFromSidereal } from "@/features/sky/lib/fromLongitude";
import { formatSkyDate } from "@/features/sky/lib/today";
import type { PanchangResult, PlanetaryPositions } from "@/shared/api/types";
import { TermLabel } from "@/shared/components/TermLabel";
import { englishLabel } from "@/shared/i18n/labels";

type WesternSkyFrameProps = {
  date: string;
  sunTropical: number;
  moonTropical: number;
  positions?: PlanetaryPositions | null;
  delhi?: PanchangResult | null;
};

function placement(longitude: number): { sign: string; degree: string } {
  return {
    sign: englishLabel("sign", signFromSidereal(longitude)),
    degree: formatDegreeInSign(degreeInSign(longitude)),
  };
}

/** Tropical Sun and Moon first. Sidereal signs, nakshatra, and Delhi tithi stay in a Vedic box. */
export function WesternSkyFrame({
  date,
  sunTropical,
  moonTropical,
  positions = null,
  delhi = null,
}: WesternSkyFrameProps) {
  const sun = placement(sunTropical);
  const moon = placement(moonTropical);
  const sunSidereal = positions ? placement(positions.sun.sidereal) : null;
  const moonSidereal = positions ? placement(positions.moon.sidereal) : null;
  const sunNak = positions ? nakshatraFromSidereal(positions.sun.sidereal) : null;
  const moonNak = positions ? nakshatraFromSidereal(positions.moon.sidereal) : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
          Tropical zodiac · noon UTC · {formatSkyDate(date)}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-surface-container-lowest p-3 shadow-sm">
          <span className="mb-1 block font-mono text-label-sm uppercase tracking-wider text-outline">
            Tropical Sun
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-headline-sm text-on-surface">{sun.sign}</span>
            <span className="font-mono text-label-sm text-primary">{sun.degree}</span>
          </div>
        </div>
        <div className="rounded-lg bg-surface-container-lowest p-3 shadow-sm">
          <span className="mb-1 block font-mono text-label-sm uppercase tracking-wider text-outline">
            Tropical Moon
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-headline-sm text-on-surface">{moon.sign}</span>
            <span className="font-mono text-label-sm text-primary">{moon.degree}</span>
          </div>
        </div>
      </div>

      <aside
        aria-label="Vedic"
        className="rounded-lg border border-outline-variant/80 bg-surface-container-lowest p-4"
      >
        <h3 className="font-mono text-label-sm uppercase tracking-wider text-secondary">Vedic</h3>
        <p className="mt-1 max-w-3xl text-body-sm text-on-surface-variant">
          Sidereal positions use the Lahiri ayanamsha. The tithi is for Delhi at local noon, not the
          tropical signs above.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {sunSidereal && moonSidereal && sunNak && moonNak && positions ? (
            <>
              <div>
                <span className="block font-mono text-label-sm uppercase tracking-wider text-outline">
                  Sidereal Sun
                </span>
                <span className="font-serif text-headline-sm text-on-surface">
                  {sunSidereal.sign} {sunSidereal.degree}
                </span>
                <span className="mt-0.5 block text-body-sm text-on-surface-variant">
                  <TermLabel type="nakshatra" value={sunNak.key} /> · Pada {sunNak.pada}
                </span>
              </div>
              <div>
                <span className="block font-mono text-label-sm uppercase tracking-wider text-outline">
                  Sidereal Moon
                </span>
                <span className="font-serif text-headline-sm text-on-surface">
                  {moonSidereal.sign} {moonSidereal.degree}
                </span>
                <span className="mt-0.5 block text-body-sm text-on-surface-variant">
                  <TermLabel type="nakshatra" value={moonNak.key} /> · Pada {moonNak.pada}
                </span>
              </div>
              <div>
                <span className="block font-mono text-label-sm uppercase tracking-wider text-outline">
                  Lahiri ayanamsha
                </span>
                <span className="font-mono text-body-sm text-on-surface">
                  {formatAbsoluteDms(positions.lahiri_ayanamsha)}
                </span>
              </div>
            </>
          ) : (
            <p className="text-body-sm text-on-surface-variant sm:col-span-2">
              Sidereal positions are unavailable until the live ephemeris responds.
            </p>
          )}
          <div>
            <span className="block font-mono text-label-sm uppercase tracking-wider text-outline">
              Delhi tithi
            </span>
            {delhi ? (
              <span className="font-serif text-headline-sm text-on-surface">
                <TermLabel type="tithi" value={delhi.tithi.name} />
              </span>
            ) : (
              <span className="text-body-sm text-on-surface-variant">Delhi panchang is offline</span>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
