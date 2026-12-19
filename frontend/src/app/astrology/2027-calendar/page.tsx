import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CoreEnrichment } from "@/features/content/recoveryEnrichment/CoreEnrichment";
import { CALENDAR_2027_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/calendar2027";
import { Calendar2027View } from "@/features/sky/components/Calendar2027View";
import {
  CALENDAR_2027_ICS_PATH,
  CALENDAR_2027_PATH,
  loadSkyEvents,
  skyEventsFileExists,
  skyEventsForYear,
} from "@/features/sky/lib/skyEvents";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export function generateMetadata(): Metadata {
  if (!skyEventsFileExists()) {
    return { title: "Astrology calendar 2027", robots: { index: false, follow: true } };
  }
  return pageMetadata({
    title: { absolute: "Astrology Calendar 2027: Retrogrades & Eclipses" },
    description:
      "Every 2027 retrograde station, new and full moon, eclipse, equinox and solstice, plus Diwali, Navratri and Eid dates, with UTC, US Eastern, US Pacific, UK and Australia times. Free .ics download.",
    canonical: CALENDAR_2027_PATH,
    ogType: "article",
  });
}

/** Renders only when data/sky-events.json exists and has 2027 rows. */
export default function Calendar2027Page() {
  if (!skyEventsFileExists()) notFound();
  const events = skyEventsForYear(2027);
  if (events.length === 0) notFound();
  return (
    <>
      <Calendar2027View
        events={events}
        icsHref={CALENDAR_2027_ICS_PATH}
        updated={loadSkyEvents().updated}
      />
      <div className="mx-auto w-full max-w-6xl px-4 pb-10">
        <CoreEnrichment content={CALENDAR_2027_ENRICHMENT} />
      </div>
    </>
  );
}
