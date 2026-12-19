// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { TodaysPositions } from "@/features/sky/components/TodaysPositions";
import { loadTodaysSky } from "@/features/sky/lib/loadTodaysSky";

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
