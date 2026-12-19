// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getAlmanacCity } from "@/shared/config/cities";
import { cityPageCopy } from "@/shared/config/cityPageCopy";

import { AlmanacCityFrame } from "@/features/marketing/components/AlmanacCityFrame";
import { PanchangView } from "@/features/panchang/components/PanchangView";
import {
  cityAlmanacBasePath,
  cityAlmanacDate,
  cityAlmanacFormValue,
} from "@/features/panchang/lib/cityAlmanacDate";
import { panchangCityFaqs } from "@/features/panchang/lib/cityFaqs";
import { PanchangExplainerBody } from "@/features/panchang/components/PanchangExplainerBody";
import { PANCHANG_EXPLAINER_HEADING } from "@/features/panchang/lib/explainer";
import { loadCityPanchang, almanacGenerateStaticParams } from "@/features/panchang/lib/fetchCityAlmanac";
import { CityAlmanacPlaceSection } from "@/features/panchang/components/CityAlmanacPlaceSection";
import { CityServerAlmanacFacts } from "@/features/panchang/components/CityServerAlmanacFacts";
import { loadCityDepthTables } from "@/features/panchang/lib/cityDepthTables";
import { loadCityYearAlmanacStats } from "@/features/panchang/lib/cityYearAlmanacStats";
import { panchangCityJsonLd } from "@/lib/seo/jsonld";
import { panchangCityFallbackMetadata } from "@/lib/seo/fallbackMetadata";
import { fitTitle } from "@/lib/seo/fitTitle";
import { isPanchangIndexCity } from "@/lib/seo/indexPolicy";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { formatSkyDateShort } from "@/features/sky/lib/today";

// Static export: every city is known at build time.
export const dynamicParams = false;

type CityPageProps = {
  params: Promise<{ city: string }>;
};

export function generateStaticParams(): { city: string }[] {
  return almanacGenerateStaticParams();
}

export async function generateMetadata({ params: paramsPromise }: CityPageProps): Promise<Metadata> {
  const params = await paramsPromise;
  const city = getAlmanacCity(params.city);
  if (!city) {
    return panchangCityFallbackMetadata();
  }
  const date = cityAlmanacDate(city);
  const basePath = cityAlmanacBasePath("panchang", city.slug);
  // ?date= noindex is X-Robots-Tag (middleware + next.config). Do not read
  // searchParams here — that flips ISR pages dynamic and 500s at runtime.
  // Absolute title (no brand suffix) keeps city + primary keyword under 60 chars.
  return pageMetadata({
    title: { absolute: fitTitle(`Panchang for ${city.name} — Today’s Tithi`) },
    description: `Today’s Panchang for ${city.name}: Tithi, Nakshatra, Yoga, Karana, sunrise and sunset on ${formatSkyDateShort(date)}, timed in the city’s own time zone.`,
    canonical: basePath,
  });
}

export default async function PanchangCityPage({ params: paramsPromise }: CityPageProps) {
  const params = await paramsPromise;
  const city = getAlmanacCity(params.city);
  if (!city) notFound();

  const basePath = cityAlmanacBasePath("panchang", city.slug);
  const date = cityAlmanacDate(city);
  const year = Number(date.slice(0, 4));
  // Year stats only when today data loads — avoids 12× cold API under crawler load.
  const data = await loadCityPanchang(city, date, false, { requirePrebuilt: true });
  const yearStats = data ? await loadCityYearAlmanacStats(city, year) : null;
  const depthTables = isPanchangIndexCity(city.slug)
    ? await loadCityDepthTables(city, date)
    : null;
  const copy = cityPageCopy("Panchang", city, date);
  const faq = data ? panchangCityFaqs(city, data) : [];
  const placeSection = <CityAlmanacPlaceSection current="panchang" city={city} stats={yearStats} />;

  return (
    <AlmanacCityFrame
      current="panchang"
      city={city}
      date={date}
      today={date}
      explainerHeading={PANCHANG_EXPLAINER_HEADING}
      explainerBody={<PanchangExplainerBody citySlug={city.slug} />}
      faq={faq}
      placeSection={placeSection}
      serverFacts={
        isPanchangIndexCity(city.slug) ? (
          <CityServerAlmanacFacts
            current="panchang"
            city={city}
            date={date}
            panchang={data}
            stats={yearStats}
            tables={depthTables}
          />
        ) : undefined
      }
      jsonLd={
        data
          ? panchangCityJsonLd({
              city: city.name,
              country: city.country,
              slug: city.slug,
              path: basePath,
              date,
              latitude: city.latitude,
              longitude: city.longitude,
              description: `${copy.blurb} ${copy.fact}`,
              faq,
            })
          : undefined
      }
    >
      <PanchangView
        defaults={cityAlmanacFormValue(city, date)}
        hideIntro
        hideResultsHeading
        todayIso={date}
        citySlug={city.slug}
        initialResult={data ?? undefined}
      />
    </AlmanacCityFrame>
  );
}
