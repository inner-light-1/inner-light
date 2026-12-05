// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { HoroscopeWidget } from "@/features/widgets/HoroscopeWidget";
import { WidgetAttribution } from "@/features/widgets/WidgetAttribution";
import { WidgetShell } from "@/features/widgets/WidgetShell";
import { loadHoroscopeWidgetData } from "@/features/widgets/loadHoroscopeWidget";
import { pageMetadata } from "@/lib/seo/pageMetadata";


export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Embeddable Daily Horoscope Widget",
    description:
      "A free iframe widget with a short daily horoscope by tropical sign for blogs and sites — plain-language love, career, and wellbeing notes that refresh each day.",
    canonical: "/widgets/horoscope",
    noindex: true,
  });
}

export default async function HoroscopeWidgetPage() {
  const data = await loadHoroscopeWidgetData();

  if (data.status !== "success") {
    return (
      <WidgetShell theme="light">
        <div className="widget-panel">
          <p className="widget-eyebrow">Today&apos;s horoscope</p>
          <p className="widget-muted">{data.message}</p>
          <WidgetAttribution href="/astrology/horoscope" campaign="horoscope" />
        </div>
      </WidgetShell>
    );
  }

  return <HoroscopeWidget date={data.date} readings={data.readings} />;
}
