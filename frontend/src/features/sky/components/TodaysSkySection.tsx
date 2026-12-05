// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { TodaysPositions } from "@/features/sky/components/TodaysPositions";
import { loadTodaysSky } from "@/features/sky/lib/loadTodaysSky";

export function TodaysSkyFallback() {
  return (
    <section
      className="flex flex-col gap-4 border border-outline-variant bg-surface-container-lowest p-6"
      aria-busy="true"
    >
      <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Today</p>
      <h2 className="mt-1 font-serif text-headline-md text-on-surface">
        Today’s planetary positions
      </h2>
      <p className="text-body-md text-on-surface-variant">Loading today’s sky…</p>
    </section>
  );
}

export async function TodaysSkySection() {
  const sky = await loadTodaysSky();
  return (
    <>
      <p className="text-body-md text-on-surface-variant">
        Planetary positions for today sit below the form so you can see the current sky while you
        enter a birth. They update with the civil day, not with the chart you are about to
        calculate.
      </p>
      <TodaysPositions sky={sky} />
    </>
  );
}
