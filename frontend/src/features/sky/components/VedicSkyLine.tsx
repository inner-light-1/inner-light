// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { formatAbsoluteDms } from "@/features/chart/lib/formatDegree";
import { nakshatraFromSidereal } from "@/features/sky/lib/fromLongitude";
import { loadTodaysSky } from "@/features/sky/lib/loadTodaysSky";
import { englishLabel } from "@/shared/i18n/labels";

/** Tithi, nakshatra, and Lahiri ayanamsha. Panchang and Vedic pages only. */
export async function VedicSkyLine() {
  // Never 500 the whole page if the sky strip upstream is down.
  let sky;
  try {
    sky = await loadTodaysSky();
  } catch {
    return null;
  }
  if (sky.status !== "success") return null;
  const nakshatra = englishLabel(
    "nakshatra",
    nakshatraFromSidereal(sky.positions.moon.sidereal).key,
  );
  const tithi = sky.panchang?.tithi.name ?? "unavailable";
  return (
    <p className="border-b border-border-hairline bg-surface-container-low/70 px-4 py-1.5 text-center font-label-data text-[13px] tracking-wide text-ink-secondary">
      Tithi {tithi} · Nakshatra {nakshatra} · Lahiri ayanamsha{" "}
      {formatAbsoluteDms(sky.positions.lahiri_ayanamsha)}
    </p>
  );
}
