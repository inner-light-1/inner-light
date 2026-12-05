// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { TransitCalendarView } from "@/features/sky/components/TransitCalendarView";
import {
  loadSkyStationsCatalog,
  skyEventsCatalogMtimeIso,
} from "@/features/sky/lib/skyStationsCatalog";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Planetary transit calendar 2026-2028",
    description:
      "Mercury through Pluto retrograde and direct stations plus new and full moons for 2026-2028, with UTC times, sign, and degree from the site sky catalog.",
    canonical: "/astrology/transit-calendar",
    ogType: "article",
  });
}

export default function TransitCalendarPage() {
  const data = loadSkyStationsCatalog();
  const dateModified = skyEventsCatalogMtimeIso() ?? "2026-01-01";
  return (
    <TransitCalendarView
      stations={data.stations}
      moonPhases={data.moon_phases}
      catalogNote={data.note}
      dataLabel="data/sky/sky-events-2026-2028.json"
      dateModified={dateModified}
    />
  );
}
