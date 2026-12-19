import type { Metadata } from "next";

import { ChoghadiyaEducation } from "@/features/choghadiya/components/ChoghadiyaEducation";
import { ChoghadiyaView } from "@/features/choghadiya/components/ChoghadiyaView";
import { CHOGHADIYA_FAQS } from "@/features/choghadiya/lib/explainer";
import { CoreEnrichment } from "@/features/content/recoveryEnrichment/CoreEnrichment";
import { CHOGHADIYA_HUB_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/choghadiya";
import { ChoghadiyaHubDiasporaBlock } from "@/features/panchang/components/DiasporaTodayTables";
import type { PanchangFormValue } from "@/features/panchang/components/PanchangForm";
import { loadCityChoghadiya } from "@/features/panchang/lib/fetchCityAlmanac";
import { todayInKolkata } from "@/features/sky/lib/today";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { choghadiyaJsonLd } from "@/lib/seo/jsonld";
import { fitTitle } from "@/lib/seo/fitTitle";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { getAlmanacCity } from "@/shared/config/cities";

const TITLE = "Choghadiya Today: USA, UK, Canada & City Tables";
const DESCRIPTION =
  "Today’s Choghadiya from local sunrise: day and night muhurta, weekday order, and indexable city tables for the USA, UK, Canada, UAE, India and Australia.";

/** Seed hub HTML with a known city so the server table is real content, not an empty shell. */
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

  const faqs = [...CHOGHADIYA_FAQS, ...CHOGHADIYA_HUB_ENRICHMENT.faqs];

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={choghadiyaJsonLd(faqs)} />
      <ChoghadiyaView
        defaults={defaults}
        todayIso={today}
        initialResult={seedPeriods ?? undefined}
      />
      <ChoghadiyaEducation
        today={
          seedCity
            ? {
                cityName: seedCity.name,
                country: seedCity.country,
                timezone: seedCity.timezone,
                date: today,
                periods: seedPeriods,
              }
            : null
        }
      />
      <ChoghadiyaHubDiasporaBlock />
      <CoreEnrichment content={CHOGHADIYA_HUB_ENRICHMENT} faqJsonLd={false} />
    </main>
  );
}
