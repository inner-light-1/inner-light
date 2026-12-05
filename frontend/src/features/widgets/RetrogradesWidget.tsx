// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { WidgetAttribution } from "@/features/widgets/WidgetAttribution";
import { WidgetThemeGate } from "@/features/widgets/WidgetThemeGate";
import type { RetrogradesWidgetData } from "@/features/widgets/loadRetrogradesWidget";
import { formatSkyDateShort } from "@/features/sky/lib/today";

type RetrogradesWidgetProps = {
  data: RetrogradesWidgetData;
};

export function RetrogradesWidget({ data }: RetrogradesWidgetProps) {
  return (
    <WidgetThemeGate>
      {() => (
        <div className="widget-panel">
          <p className="widget-eyebrow">Retrogrades today</p>
          {data.status === "success" ? (
            <>
              <p className="widget-date">{formatSkyDateShort(data.date)}</p>
              <p
                className={`widget-status${data.mercuryRetrograde ? " widget-status-yes" : ""}`}
              >
                Mercury retrograde: {data.mercuryRetrograde ? "Yes" : "No"}
              </p>
              {data.others.length > 0 ? (
                <ul className="widget-list">
                  {data.others.map((planet) => (
                    <li key={planet.name}>
                      <span>{planet.name}</span>
                      <span className="widget-dd-mono">{planet.sign}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="widget-muted">
                  {data.mercuryRetrograde
                    ? "No other planets are retrograde in today’s snapshot."
                    : "No planets are marked retrograde in today’s snapshot."}
                </p>
              )}
            </>
          ) : (
            <p className="widget-muted">{data.message}</p>
          )}
          <WidgetAttribution href="/astrology/retrogrades-today" campaign="retrogrades" />
        </div>
      )}
    </WidgetThemeGate>
  );
}
