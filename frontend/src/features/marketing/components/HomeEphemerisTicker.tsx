// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { TodaysSkyState } from "@/features/sky/lib/todaySky";
import { formatAbsoluteDms } from "@/features/chart/lib/formatDegree";
import { moonPhaseFromLongitudes } from "@/features/daily/moonPhase";
import { signFromSidereal } from "@/features/sky/lib/fromLongitude";
import { englishLabel } from "@/shared/i18n/labels";

type HomeEphemerisTickerProps = {
  sky: TodaysSkyState;
};

export function HomeEphemerisTicker({ sky }: HomeEphemerisTickerProps) {
  const items: string[] = [];

  if (sky.status === "success") {
    const sunSign = englishLabel("sign", signFromSidereal(sky.positions.sun.tropical));
    const moonSign = englishLabel("sign", signFromSidereal(sky.positions.moon.tropical));
    const phase = moonPhaseFromLongitudes(
      sky.positions.sun.tropical,
      sky.positions.moon.tropical,
    );
    items.push(`Sun in ${sunSign}`);
    items.push(`Moon in ${moonSign} · ${phase}`);
    if (sky.panchang) {
      items.push(`Tithi · ${sky.panchang.tithi.name}`);
      items.push(
        `Nakshatra · ${englishLabel("nakshatra", sky.panchang.nakshatra.name)}`,
      );
    }
    items.push(`Lahiri ayanamsha ${formatAbsoluteDms(sky.positions.lahiri_ayanamsha)}`);
    if (sky.panchang) {
      items.push(sky.panchang.vaara.name);
    }
  } else {
    items.push("Today’s sky unavailable");
  }

  return (
    <section
      aria-label="Today’s sky snapshot"
      className="-mx-4 border-y border-surface-container-highest bg-surface-container-low sm:mx-0 sm:rounded-lg sm:border"
    >
      {/* Mobile: single-line horizontal scroll, contained so the page does not overflow.
          Desktop (sm+): wrap as before — unchanged. */}
      <div className="overflow-x-auto px-4 py-2.5 sm:overflow-visible">
        <div className="flex w-max items-center gap-x-4 font-mono text-label-sm uppercase tracking-wider text-on-surface-variant sm:w-auto sm:flex-wrap sm:gap-y-1.5">
          <span className="shrink-0 font-medium text-primary">Live · sky</span>
          {items.map((item) => (
            <span key={item} className="inline-flex shrink-0 items-center gap-4">
              <span className="text-outline-variant" aria-hidden>
                ·
              </span>
              <span className={item.startsWith("Nakshatra") ? "text-primary" : undefined}>
                {item}
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
