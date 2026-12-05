// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { PanchangLimbs } from "@/features/sky/components/PanchangLimbs";
import { SkyPositionsTable } from "@/features/sky/components/SkyPositionsTable";
import type { TodaysSkyState } from "@/features/sky/lib/todaySky";
import { formatSkyDate } from "@/features/sky/lib/today";

type TodaysPositionsProps = {
  sky: TodaysSkyState;
};

export function TodaysPositions({ sky }: TodaysPositionsProps) {
  return (
    <section
      id="todays-sky"
      className="flex flex-col gap-4 border border-outline-variant bg-surface-container-lowest p-6"
    >
      <div>
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Today</p>
        <h2 className="mt-1 font-serif text-headline-md text-on-surface">
          Today’s planetary positions
        </h2>
        <p className="mt-1 text-body-md text-on-surface-variant">
          Sidereal positions at noon UTC for {formatSkyDate(sky.date)}. Sign and
          Nakshatra follow the sidereal longitude. This is a snapshot of the current sky for that
          civil day.
        </p>
      </div>

      {sky.status === "error" ? (
        <p className="border border-outline-variant bg-error-container p-4 text-body-md text-on-error-container">
          {sky.message}
        </p>
      ) : (
        <>
          {sky.panchang ? <PanchangLimbs panchang={sky.panchang} /> : null}
          <SkyPositionsTable positions={sky.positions} />
        </>
      )}
    </section>
  );
}
