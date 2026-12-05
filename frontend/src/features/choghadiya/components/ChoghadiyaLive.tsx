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

function useTickingNow(ms = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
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
  const live = isCurrentDate(date, now);
  const currentKey = live ? currentPeriodKey(periods, now) : null;
  const nowPct = live ? nowOnRibbonPercent(periods, now) : null;

  return (
    <>
      <ChoghadiyaRibbon periods={periods} currentKey={currentKey} nowPct={nowPct} />
      <ChoghadiyaTables periods={periods} currentKey={currentKey} />
    </>
  );
}
