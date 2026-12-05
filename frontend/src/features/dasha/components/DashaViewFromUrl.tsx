// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { CalculatorRobotsNoindex } from "@/features/chart/components/CalculatorRobotsNoindex";
import { useBirthChartUrlDefaults } from "@/features/chart/hooks/useBirthChartUrlDefaults";
import { DashaView } from "@/features/dasha/components/DashaView";

/**
 * DashaView seeds its form state once, so remount it when share-link defaults
 * are read from `window.location.search` after hydration.
 */
export function DashaViewFromUrl() {
  const { defaults, hasQuery } = useBirthChartUrlDefaults("vedic");
  const { system: _system, ...formDefaults } = defaults;
  return (
    <>
      <CalculatorRobotsNoindex />
      <DashaView key={hasQuery ? "query" : "blank"} defaults={formDefaults} />
    </>
  );
}
