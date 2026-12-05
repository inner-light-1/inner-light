import type { Metadata } from "next";
import { fitTitle } from "@/lib/seo/fitTitle";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { ChoghadiyaEducation } from "@/features/choghadiya/components/ChoghadiyaEducation";
import { ChoghadiyaView } from "@/features/choghadiya/components/ChoghadiyaView";
import { PageFaq } from "@/features/content/components/PageFaq";
import { CHOGHADIYA_FAQS } from "@/features/content/lib/toolFaqs";
import { CoreEnrichment } from "@/features/content/recoveryEnrichment/CoreEnrichment";
import { CHOGHADIYA_HUB_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/choghadiya";
import type { PanchangFormValue } from "@/features/panchang/components/PanchangForm";
import { loadCityChoghadiya } from "@/features/panchang/lib/fetchCityAlmanac";
import { getAlmanacCity } from "@/shared/config/cities";
import { todayInKolkata } from "@/features/sky/lib/today";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { choghadiyaJsonLd } from "@/lib/seo/jsonld";

const TITLE = "Choghadiya Timings for Today";
const DESCRIPTION =
  "Today’s Choghadiya muhurta windows for your city — including USA, UK, UAE, India, and more — timed from local sunrise and sunset.";

/** Seed hub HTML with a known city so LCP is real table content, not an empty shell. */
const HUB_SEED_SLUG = "delhi";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: fitTitle(TITLE) },
    description: DESCRIPTION,
    canonical: "/panchang/choghadiya",
  });
}

export default async function ChoghadiyaPage() {
  const today = todayInKolkata();
  const seedCity = getAlmanacCity(HUB_SEED_SLUG);
  const seedPeriods = seedCity
    ? await loadCityChoghadiya(seedCity, today, false, { requirePrebuilt: true })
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
      <JsonLd data={choghadiyaJsonLd([...CHOGHADIYA_FAQS, ...CHOGHADIYA_HUB_ENRICHMENT.faqs])} />
      <ChoghadiyaView
        defaults={defaults}
        todayIso={today}
        initialResult={seedPeriods ?? undefined}
      >
        <ChoghadiyaEducation />
      </ChoghadiyaView>
      <PageFaq items={CHOGHADIYA_FAQS} includeJsonLd={false} />
      <CoreEnrichment content={CHOGHADIYA_HUB_ENRICHMENT} faqJsonLd={false} />
    </main>
  );
}