// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useMemo, useState } from "react";

import { formatMaster } from "@/features/numerology/lib/formatNumber";
import { lifePathFromIsoDate } from "@/features/numerology/lib/lifePathNumber";
import { numberSense, numberTitle } from "@/features/numerology/lib/numberMeanings";
import { WidgetAttribution } from "@/features/widgets/WidgetAttribution";
import { WidgetThemeGate } from "@/features/widgets/WidgetThemeGate";

export function LifePathWidget() {
  const [iso, setIso] = useState("");
  const result = useMemo(() => {
    if (!iso) return null;
    const value = lifePathFromIsoDate(iso);
    if (value == null) return { error: "Enter a valid birth date." as const };
    return {
      value,
      title: numberTitle(value),
      sense: numberSense(value),
    };
  }, [iso]);

  return (
    <WidgetThemeGate>
      {() => (
        <div className="widget-panel">
          <p className="widget-eyebrow">Life Path number</p>
          <div className="widget-form">
            <div className="widget-form-row">
              <label htmlFor="widget-life-path-date">Birth date</label>
              <input
                id="widget-life-path-date"
                type="date"
                className="widget-input"
                value={iso}
                onChange={(event) => setIso(event.target.value)}
              />
            </div>
          </div>
          {result && "error" in result ? (
            <p className="widget-muted">{result.error}</p>
          ) : null}
          {result && "value" in result && result.value != null ? (
            <>
              <p className="widget-title">
                Life Path {formatMaster(result.value)}
              </p>
              <p className="widget-headline">{result.title}</p>
              <p className="widget-muted">{result.sense}</p>
            </>
          ) : null}
          <p className="widget-privacy">Your date stays in your browser.</p>
          <WidgetAttribution href="/numerology/life-path-calculator" campaign="life-path" />
        </div>
      )}
    </WidgetThemeGate>
  );
}
