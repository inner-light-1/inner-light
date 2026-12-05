// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect, useState } from "react";

import { WidgetAttribution } from "@/features/widgets/WidgetAttribution";
import { WidgetThemeGate } from "@/features/widgets/WidgetThemeGate";
import type { FestivalWidgetData } from "@/features/widgets/loadFestivalWidget";

type FestivalWidgetProps = {
  data: FestivalWidgetData;
  catalog: Record<string, FestivalWidgetData>;
};

function countdownLabel(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "1 day remaining";
  return `${days} days remaining`;
}

export function FestivalWidget({ data, catalog }: FestivalWidgetProps) {
  const [shown, setShown] = useState(data);

  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("festival");
    if (!slug) return;
    const pinned = catalog[slug];
    if (pinned) setShown(pinned);
  }, [catalog]);

  return (
    <WidgetThemeGate>
      {() => (
        <div className="widget-panel">
          <p className="widget-eyebrow">{shown.pinned ? "Festival" : "Next festival"}</p>
          <p className="widget-title">{shown.title}</p>
          <p className="widget-date">{shown.dateLabel}</p>
          {shown.daysRemaining != null ? (
            <p className="widget-headline">{countdownLabel(shown.daysRemaining)}</p>
          ) : (
            <p className="widget-muted">This date has passed.</p>
          )}
          <WidgetAttribution href={shown.href} campaign="festival" />
        </div>
      )}
    </WidgetThemeGate>
  );
}
