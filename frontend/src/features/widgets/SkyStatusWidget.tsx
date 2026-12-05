"use client";

import { WidgetAttribution } from "@/features/widgets/WidgetAttribution";
import { WidgetThemeGate } from "@/features/widgets/WidgetThemeGate";
import type { SkyStatusWidgetData } from "@/features/widgets/loadSkyStatusWidget";
import {
  describeNextStation,
  describeStationPlace,
} from "@/features/widgets/mercuryStatus";
import { formatSkyDateShort } from "@/features/sky/lib/today";

type SkyStatusWidgetProps = {
  data: SkyStatusWidgetData;
};

/** Moon phase + Mercury retrograde/direct status in one embeddable panel. */
export function SkyStatusWidget({ data }: SkyStatusWidgetProps) {
  const { moon, mercury } = data;
  const nextLine = describeNextStation(mercury?.next ?? null);
  const place = describeStationPlace(mercury?.next ?? null);

  return (
    <WidgetThemeGate>
      {() => (
        <div className="widget-panel">
          <p className="widget-eyebrow">Sky status</p>
          <p className="widget-date">{formatSkyDateShort(data.date)} · UTC</p>

          {moon.status === "success" ? (
            <>
              <p className="widget-title">{moon.phase}</p>
              <p className="widget-compact-line">
                {moon.illuminationPct}% illuminated · Moon in {moon.moonSign} · Sun in{" "}
                {moon.sunSign}
              </p>
            </>
          ) : (
            <p className="widget-muted">{moon.message}</p>
          )}

          <div className="widget-divider">
            <p className="widget-eyebrow">Mercury</p>
            {mercury ? (
              <>
                <p
                  className={`widget-status${mercury.retrograde ? " widget-status-yes" : ""}`}
                  style={{ marginTop: "0.25rem" }}
                >
                  {mercury.retrograde ? "Retrograde" : "Direct"}
                </p>
                {nextLine ? (
                  <p className="widget-compact-line">
                    Next: {nextLine}
                    {place ? ` · ${place}` : ""}
                  </p>
                ) : (
                  <p className="widget-compact-line">No later station in the sky calendar yet.</p>
                )}
              </>
            ) : (
              <p className="widget-muted">Mercury status is unavailable right now.</p>
            )}
          </div>

          <WidgetAttribution href="/embed" campaign="sky-status" />
        </div>
      )}
    </WidgetThemeGate>
  );
}
