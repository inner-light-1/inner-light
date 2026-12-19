// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { moonPhaseFromLongitudes } from "@/features/daily/moonPhase";
import { loadWesternSky } from "@/features/sky/lib/loadWesternSky";
import { signFromSidereal } from "@/features/sky/lib/fromLongitude";
import { englishLabel } from "@/shared/i18n/labels";

type WesternSkyStripProps = {
  date?: string;
};

const WESTERN_LINKS = [
  { href: "/astrology/retrogrades-today", label: "Retrogrades today" },
  { href: "/astrology/sun-sign-calculator", label: "Sun sign calculator" },
  { href: "/learn/natal-chart", label: "Natal chart guide" },
  {
    href: "/blog/mercury-retrograde-scorpio-each-sign",
    label: "Mercury retrograde in Scorpio",
  },
] as const;

/** One tropical line: Sun sign, Moon sign, and the shared Moon phase name. */
export async function WesternSkyStrip({ date }: WesternSkyStripProps) {
  const sky = await loadWesternSky(date);
  if (sky.status !== "ready") {
    return (
      <p className="font-body-sm text-body-sm text-ink-secondary">
        {WESTERN_LINKS.map((link, index) => (
          <span key={link.href}>
            {index > 0 ? <span className="text-ink-muted"> · </span> : null}
            <Link
              href={link.href}
              prefetch={false}
              className="inline-flex min-h-11 items-center text-primary hover:underline"
            >
              {link.label}
            </Link>
          </span>
        ))}
      </p>
    );
  }
  const sun = englishLabel("sign", signFromSidereal(sky.sunTropical));
  const moon = englishLabel("sign", signFromSidereal(sky.moonTropical));
  const phase = moonPhaseFromLongitudes(sky.sunTropical, sky.moonTropical);
  return (
    <div className="space-y-1">
      <p className="font-label-data text-[13px] tracking-wide text-ink-secondary">
        Sun in {sun} · Moon in {moon} · {phase}
      </p>
      <p className="font-body-sm text-body-sm text-ink-secondary">
        {WESTERN_LINKS.map((link, index) => (
          <span key={link.href}>
            {index > 0 ? <span className="text-ink-muted"> · </span> : null}
            <Link
              href={link.href}
              prefetch={false}
              className="inline-flex min-h-11 items-center text-primary hover:underline"
            >
              {link.label}
            </Link>
          </span>
        ))}
      </p>
    </div>
  );
}
