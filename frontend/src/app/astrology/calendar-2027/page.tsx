// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Calendar2027View } from "@/features/sky/components/Calendar2027View";
import { skyEventsFileExists, skyEventsForYear } from "@/features/sky/lib/skyEvents";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export function generateMetadata(): Metadata {
  if (!skyEventsFileExists()) {
    return { title: "Calendar 2027", robots: { index: false, follow: true } };
  }
  return pageMetadata({
    title: "Astrology calendar 2027",
    description:
      "2027 retrogrades, eclipses, and moon phases with US Eastern, US Pacific, UK, and Australia Eastern reference times.",
    canonical: "/astrology/calendar-2027",
  });
}

/** Renders only when data/sky-events.json exists and has 2027 rows. */
export default function Calendar2027Page() {
  if (!skyEventsFileExists()) notFound();
  const events = skyEventsForYear(2027);
  if (events.length === 0) notFound();
  return <Calendar2027View events={events} icsHref="/astrology/calendar-2027.ics" />;
}
