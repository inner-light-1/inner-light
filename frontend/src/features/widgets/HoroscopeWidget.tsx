// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import {
  TROPICAL_SIGN_SLUGS,
  signKeyFromTropicalSlug,
  type TropicalSignSlug,
} from "@/features/daily/signSlugs";
import { horoscopePath } from "@/features/horoscope/paths";
import { WidgetAttribution } from "@/features/widgets/WidgetAttribution";
import { WidgetShell } from "@/features/widgets/WidgetShell";
import type { HoroscopeWidgetReadings } from "@/features/widgets/loadHoroscopeWidget";
import { parseWidgetSign, parseWidgetTheme } from "@/features/widgets/widgetParams";
import { formatSkyDateShort } from "@/features/sky/lib/today";
import { SIGNS } from "@/shared/i18n/labels";

const CATEGORY_ROWS = [
  { key: "love", label: "Love" },
  { key: "career", label: "Career" },
  { key: "money", label: "Money" },
  { key: "health", label: "Health" },
] as const;

type HoroscopeWidgetProps = {
  date: string;
  readings: HoroscopeWidgetReadings;
};

function signLabel(slug: TropicalSignSlug): string {
  const key = signKeyFromTropicalSlug(slug);
  return key ? SIGNS[key].english : slug;
}

function HoroscopeWidgetInner({ date, readings }: HoroscopeWidgetProps) {
  const params = useSearchParams();
  const theme = useMemo(
    () => parseWidgetTheme(params.get("theme") ?? undefined),
    [params],
  );
  const { sign: initialSign, pinned } = useMemo(
    () => parseWidgetSign(params.get("sign") ?? undefined),
    [params],
  );
  const [sign, setSign] = useState<TropicalSignSlug>(initialSign);
  // Keep selection in sync if the URL changes (rare in embeds).
  const activeSign = pinned ? initialSign : sign;
  const reading = readings[activeSign];
  const attributionHref = useMemo(() => horoscopePath(activeSign), [activeSign]);

  return (
    <WidgetShell theme={theme}>
      <div className="widget-panel">
        <p className="widget-eyebrow">Today&apos;s horoscope</p>
        <p className="widget-date">{formatSkyDateShort(date)}</p>

        {pinned ? (
          <p className="widget-sign-pinned">{signLabel(activeSign)}</p>
        ) : (
          <label className="widget-select-wrap">
            <span className="sr-only">Zodiac sign</span>
            <select
              value={activeSign}
              onChange={(event) => setSign(event.target.value as TropicalSignSlug)}
              className="widget-select"
            >
              {TROPICAL_SIGN_SLUGS.map((slug) => (
                <option key={slug} value={slug}>
                  {signLabel(slug)}
                </option>
              ))}
            </select>
          </label>
        )}

        <p className="widget-headline">
          {reading.general ?? "Today’s short reading could not be loaded for this sign."}
        </p>

        <div className="widget-lines">
          {CATEGORY_ROWS.map(({ key, label }) => (
            <div key={key}>
              <p className="widget-line-label">{label}</p>
              <p className="widget-line-body">
                {reading[key] ?? "No short line for this area today."}
              </p>
            </div>
          ))}
        </div>

        <WidgetAttribution href={attributionHref} campaign="horoscope" />
      </div>
    </WidgetShell>
  );
}

export function HoroscopeWidget({ date, readings }: HoroscopeWidgetProps) {
  return (
    <Suspense
      fallback={
        <WidgetShell theme="light">
          <div className="widget-panel">
            <p className="widget-eyebrow">Today&apos;s horoscope</p>
            <p className="widget-muted">Loading…</p>
          </div>
        </WidgetShell>
      }
    >
      <HoroscopeWidgetInner date={date} readings={readings} />
    </Suspense>
  );
}
