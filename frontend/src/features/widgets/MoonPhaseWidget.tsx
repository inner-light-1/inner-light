// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { WidgetAttribution } from "@/features/widgets/WidgetAttribution";
import { WidgetThemeGate } from "@/features/widgets/WidgetThemeGate";
import type { MoonPhaseWidgetData } from "@/features/widgets/loadMoonPhaseWidget";
import { formatSkyDateShort } from "@/features/sky/lib/today";

type MoonPhaseWidgetProps = {
  data: MoonPhaseWidgetData;
};

export function MoonPhaseWidget({ data }: MoonPhaseWidgetProps) {
  return (
    <WidgetThemeGate>
      {() => (
        <div className="widget-panel">
          <p className="widget-eyebrow">Moon phase</p>
          {data.status === "success" ? (
            <>
              <p className="widget-date">{formatSkyDateShort(data.date)}</p>
              <p className="widget-title">{data.phase}</p>
              <dl className="widget-dl">
                <div>
                  <dt className="widget-dt">Illumination</dt>
                  <dd className="widget-dd widget-dd-mono">{data.illuminationPct}%</dd>
                </div>
                <div>
                  <dt className="widget-dt">Sun</dt>
                  <dd className="widget-dd">{data.sunSign}</dd>
                </div>
                <div className="widget-dl-wide">
                  <dt className="widget-dt">Moon</dt>
                  <dd className="widget-dd">{data.moonSign}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="widget-muted">{data.message}</p>
          )}
          <WidgetAttribution href="/astrology/moon-phase" campaign="moon-phase" />
        </div>
      )}
    </WidgetThemeGate>
  );
}
