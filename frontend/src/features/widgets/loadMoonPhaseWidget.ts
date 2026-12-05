// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  moonElongation,
  moonIllumination,
  moonPhaseFromLongitudes,
  type MoonPhase,
} from "@/features/daily/moonPhase";
import { loadDailyPositions } from "@/features/daily/loadDaily";
import { signFromSidereal } from "@/features/sky/lib/fromLongitude";
import { SIGNS } from "@/shared/i18n/labels";

export type MoonPhaseWidgetData =
  | {
      status: "success";
      date: string;
      phase: MoonPhase;
      illuminationPct: number;
      sunSign: string;
      moonSign: string;
    }
  | { status: "error"; date: string; message: string };

/** Same noon-UTC snapshot as /astrology/moon-phase — no separate computation. */
export async function loadMoonPhaseWidgetData(): Promise<MoonPhaseWidgetData> {
  const sky = await loadDailyPositions();
  if (sky.status !== "success") {
    return { status: "error", date: sky.date, message: sky.message };
  }
  const { sun, moon } = sky.positions;
  const elongation = moonElongation(sun.tropical, moon.tropical);
  const phase = moonPhaseFromLongitudes(sun.tropical, moon.tropical);
  const illuminationPct = Math.round(moonIllumination(elongation) * 100);
  return {
    status: "success",
    date: sky.date,
    phase,
    illuminationPct,
    sunSign: SIGNS[signFromSidereal(sun.tropical)].english,
    moonSign: SIGNS[signFromSidereal(moon.tropical)].english,
  };
}
