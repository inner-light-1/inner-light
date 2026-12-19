import type { Metadata } from "next";
import { fitTitle } from "@/lib/seo/fitTitle";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { FestivalHubCard } from "@/features/guides/components/FestivalHubCard";
import { PanchangEducation } from "@/features/panchang/components/PanchangEducation";
import { PanchangView } from "@/features/panchang/components/PanchangView";
import type { PanchangFormValue } from "@/features/panchang/components/PanchangForm";
import { PageFaq } from "@/features/content/components/PageFaq";
import { PANCHANG_FAQS } from "@/features/content/lib/toolFaqs";
import { CoreEnrichment } from "@/features/content/recoveryEnrichment/CoreEnrichment";
import { PANCHANG_HUB_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/panchang";
import { loadCityPanchang } from "@/features/panchang/lib/fetchCityAlmanac";
import { getAlmanacCity } from "@/shared/config/cities";
import { todayInKolkata } from "@/features/sky/lib/today";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { panchangJsonLd } from "@/lib/seo/jsonld";

const TITLE = "Today's Panchang: Tithi, Nakshatra, Yoga & Karana";
const DESCRIPTION =
  "Today’s Panchang for any date and place: Tithi, Nakshatra, Yoga, Karana, sunrise, sunset, Rahu Kaal and Abhijit Muhurta in local time.";

const HUB_SEED_SLUG = "delhi";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: fitTitle(TITLE) },
    description: DESCRIPTION,
    canonical: "/panchang",
  });
}

export default async function PanchangPage() {
  const today = todayInKolkata();
  const seedCity = getAlmanacCity(HUB_SEED_SLUG);
  const seedData = seedCity
    ? await loadCityPanchang(seedCity, today, false, { requirePrebuilt: true })
    : null;
  const defaults: PanchangFormValue = seedCity
    ? {
        date: today,
        city: seedCity.name,
        country: seedCity.country,
        latitude: seedCity.latitude,
        longitude: seedCity.longitude,
      }
    : {
        date: today,
        city: "",
        country: "",
        latitude: null,
        longitude: null,
      };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={panchangJsonLd([...PANCHANG_FAQS, ...PANCHANG_HUB_ENRICHMENT.faqs])} />
      <PanchangView defaults={defaults} todayIso={today} initialResult={seedData ?? undefined}>
        <PanchangEducation />
      </PanchangView>
      <FestivalHubCard />
      <PageFaq items={PANCHANG_FAQS} includeJsonLd={false} />
      <CoreEnrichment content={PANCHANG_HUB_ENRICHMENT} faqJsonLd={false} />
    </main>
  );
}