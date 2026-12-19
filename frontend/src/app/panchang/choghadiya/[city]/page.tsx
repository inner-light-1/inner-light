import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getAlmanacCity } from "@/shared/config/cities";
import { cityPageCopy } from "@/shared/config/cityPageCopy";

import { ChoghadiyaView } from "@/features/choghadiya/components/ChoghadiyaView";
import { ChoghadiyaExplainerBody } from "@/features/choghadiya/components/ChoghadiyaExplainerBody";
import { CHOGHADIYA_EXPLAINER_HEADING } from "@/features/choghadiya/lib/explainer";
import { CoreEnrichment } from "@/features/content/recoveryEnrichment/CoreEnrichment";
import { getCoreEnrichment } from "@/features/content/recoveryEnrichment/registry";
import { AlmanacCityFrame } from "@/features/marketing/components/AlmanacCityFrame";
import {
  cityAlmanacBasePath,
  cityAlmanacDate,
  cityAlmanacFormValue,
} from "@/features/panchang/lib/cityAlmanacDate";
import { choghadiyaCityFaqs } from "@/features/panchang/lib/cityFaqs";
import { CityAlmanacPlaceSection } from "@/features/panchang/components/CityAlmanacPlaceSection";
import { UsaChoghadiyaTodayBlock } from "@/features/panchang/components/DiasporaTodayTables";
import { CityServerAlmanacFacts } from "@/features/panchang/components/CityServerAlmanacFacts";
import { loadCityDepthTables } from "@/features/panchang/lib/cityDepthTables";
import {
  almanacGenerateStaticParams,
  loadCityChoghadiya,
  loadCityPanchang,
} from "@/features/panchang/lib/fetchCityAlmanac";
import { loadCityYearAlmanacStats } from "@/features/panchang/lib/cityYearAlmanacStats";
import { choghadiyaCityJsonLd } from "@/lib/seo/jsonld";
import { choghadiyaCityFallbackMetadata } from "@/lib/seo/fallbackMetadata";
import { fitTitle } from "@/lib/seo/fitTitle";
import { isChoghadiyaIndexCity } from "@/lib/seo/indexPolicy";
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
    return choghadiyaCityFallbackMetadata();
  }
  const date = cityAlmanacDate(city);
  const basePath = cityAlmanacBasePath("choghadiya", city.slug);
  // ?date= noindex is X-Robots-Tag only — do not read searchParams (ISR 500).
  // City owns "[city] choghadiya"; hub keeps "Choghadiya Timings for Today".
  // US cities also surface in "choghadiya today usa" — keep country in the title.
  const place = city.country ? `${city.name}, ${city.country}` : city.name;
  const usCity = city.country === "United States";
  // Absolute title drops brand suffix; keep city + “Choghadiya Today” keyword.
  return pageMetadata({
    title: {
      absolute: fitTitle(
        usCity
          ? `${city.name} Choghadiya Today — USA · Inner Light`
          : `${city.name} Choghadiya Today · Inner Light`,
      ),
    },
    description: `Today’s Choghadiya day and night windows for ${place} on ${formatSkyDateShort(date)}, timed from local sunrise and sunset. Check Auspicious and Inauspicious slots before you start.`,
    canonical: basePath,
  });
}

export default async function ChoghadiyaCityPage({ params: paramsPromise }: CityPageProps) {
  const params = await paramsPromise;
  const city = getAlmanacCity(params.city);
  if (!city) notFound();

  const basePath = cityAlmanacBasePath("choghadiya", city.slug);
  const date = cityAlmanacDate(city);
  const year = Number(date.slice(0, 4));
  const periods = await loadCityChoghadiya(city, date, false, { requirePrebuilt: true });
  const panchang = isChoghadiyaIndexCity(city.slug)
    ? await loadCityPanchang(city, date, false, { requirePrebuilt: true })
    : null;
  const yearStats = periods ? await loadCityYearAlmanacStats(city, year) : null;
  const depthTables = isChoghadiyaIndexCity(city.slug)
    ? await loadCityDepthTables(city, date)
    : null;
  const copy = cityPageCopy("Choghadiya", city, date);
  const faq = periods ? choghadiyaCityFaqs(city, date, periods) : [];
  const enrichment = getCoreEnrichment(basePath);
  const placeSection = <CityAlmanacPlaceSection current="choghadiya" city={city} stats={yearStats} />;

  return (
    <AlmanacCityFrame
      current="choghadiya"
      city={city}
      date={date}
      today={date}
      explainerHeading={CHOGHADIYA_EXPLAINER_HEADING}
      explainerBody={<ChoghadiyaExplainerBody citySlug={city.slug} />}
      faq={faq}
      placeSection={placeSection}
      serverFacts={
        isChoghadiyaIndexCity(city.slug) ? (
          <CityServerAlmanacFacts
            current="choghadiya"
            city={city}
            date={date}
            panchang={panchang}
            periods={periods}
            stats={yearStats}
            tables={depthTables}
          />
        ) : undefined
      }
      enrichment={
        enrichment ? (
          <CoreEnrichment content={enrichment} faqJsonLd={!periods} />
        ) : undefined
      }
      jsonLd={
        periods
          ? choghadiyaCityJsonLd({
              city: city.name,
              country: city.country,
              slug: city.slug,
              path: basePath,
              date,
              latitude: city.latitude,
              longitude: city.longitude,
              description: `${copy.blurb} ${copy.fact}`,
              faq: enrichment ? [...faq, ...enrichment.faqs] : faq,
            })
          : undefined
      }
    >
      <ChoghadiyaView
        defaults={cityAlmanacFormValue(city, date)}
        hideIntro
        hideResultsHeading
        todayIso={date}
        citySlug={city.slug}
        initialResult={periods ?? undefined}
      />
      {city.slug === "los-angeles" ? <UsaChoghadiyaTodayBlock /> : null}
    </AlmanacCityFrame>
  );
}
