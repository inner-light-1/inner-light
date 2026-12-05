// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { TodaysSkyState } from "@/features/sky/lib/todaySky";
import { formatAbsoluteDms } from "@/features/chart/lib/formatDegree";
import { moonPhaseFromLongitudes } from "@/features/daily/moonPhase";
import { signFromSidereal } from "@/features/sky/lib/fromLongitude";
import { englishLabel } from "@/shared/i18n/labels";

type SkyStatusBarProps = {
  sky: TodaysSkyState;
};

/** Compact live sky strip for the shared site header. */
export function SkyStatusBar({ sky }: SkyStatusBarProps) {
  const left: string[] = [];
  const right: string[] = [];

  if (sky.status === "success") {
    const sunSign = englishLabel("sign", signFromSidereal(sky.positions.sun.tropical));
    const moonSign = englishLabel("sign", signFromSidereal(sky.positions.moon.tropical));
    const phase = moonPhaseFromLongitudes(
      sky.positions.sun.tropical,
      sky.positions.moon.tropical,
    );
    left.push(`SUN IN ${sunSign.toUpperCase()}`);
    left.push(`MOON IN ${moonSign.toUpperCase()}`);
    left.push(phase.toUpperCase());
    if (sky.panchang) {
      right.push(`TITHI: ${sky.panchang.tithi.name.toUpperCase()}`);
      right.push(
        `NAKSHATRA: ${englishLabel("nakshatra", sky.panchang.nakshatra.name).toUpperCase()}`,
      );
    }
    right.push(`LAHIRI AYANAMSHA ${formatAbsoluteDms(sky.positions.lahiri_ayanamsha)}`);
    if (sky.panchang) {
      right.push(sky.panchang.vaara.name.toUpperCase());
    }
  } else {
    left.push("SKY UNAVAILABLE");
  }

  return (
    <div className="overflow-x-auto border-b border-border-hairline bg-surface-container-low/70 px-4 py-1.5 text-center">
      <div className="shell-container flex items-center justify-between gap-4 whitespace-nowrap font-label-data text-[11px] tracking-wider text-ink-muted">
        <div className="flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
          <span className="font-medium tracking-widest text-primary">LIVE</span>
          <span aria-hidden>·</span>
          <span>SKY</span>
          {left.map((item) => (
            <span key={item} className="inline-flex items-center gap-2">
              <span aria-hidden>·</span>
              <span>{item}</span>
            </span>
          ))}
        </div>
        <div className="hidden items-center gap-3 md:flex">
          {right.map((item, index) => (
            <span key={item} className="inline-flex items-center gap-3">
              {index > 0 ? <span aria-hidden>·</span> : null}
              <span className={index === right.length - 1 ? "font-medium text-ink-secondary" : undefined}>
                {item}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
