// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect, useState } from "react";

import type { ChoghadiyaPeriod } from "@/shared/api/types";

import { ChoghadiyaRibbon } from "@/features/choghadiya/components/ChoghadiyaRibbon";
import { ChoghadiyaTables } from "@/features/choghadiya/components/ChoghadiyaTables";
import {
  currentPeriodKey,
  isCurrentDate,
  nowOnRibbonPercent,
} from "@/features/choghadiya/lib/currentPeriod";

function useTickingNow(ms = 30_000): Date | null {
  // Start unset so SSR HTML and the first client render match. The live slot
  // depends on the visitor clock, which is not available at export time.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return now;
}

type ChoghadiyaLiveProps = {
  periods: ChoghadiyaPeriod[];
  date: string;
};

export function ChoghadiyaLive({ periods, date }: ChoghadiyaLiveProps) {
  const now = useTickingNow();
  const live = now != null && isCurrentDate(date, now);
  const currentKey = live && now ? currentPeriodKey(periods, now) : null;
  const nowPct = live && now ? nowOnRibbonPercent(periods, now) : null;

  return (
    <>
      <ChoghadiyaRibbon periods={periods} currentKey={currentKey} nowPct={nowPct} />
      <ChoghadiyaTables periods={periods} currentKey={currentKey} />
    </>
  );
}
