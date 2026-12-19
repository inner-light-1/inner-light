import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { PageFaq } from "@/features/content/components/PageFaq";
import { MOON_PHASE_FAQS } from "@/features/content/lib/toolFaqs";
import { CoreEnrichment } from "@/features/content/recoveryEnrichment/CoreEnrichment";
import { MOON_PHASE_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/moonPhase";
import { loadDailyPositions } from "@/features/daily/loadDaily";
import { MoonPhaseView } from "@/features/daily/MoonPhaseView";
import { renderIsrPage } from "@/shared/api/isrPage";


export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Moon Phase Today",
    description:
      "See today’s Moon phase, illumination and lunar age, plus the next New Moon, Full Moon and quarter dates from the Swiss Ephemeris.",
    canonical: "/astrology/moon-phase",
    ogType: "article",
  });
}

export default async function MoonPhasePage() {
  return renderIsrPage(async () => {
    const sky = await loadDailyPositions();
    return (
      <>
        <MoonPhaseView sky={sky} extraFaqs={MOON_PHASE_ENRICHMENT.faqs} />
        <div className="shell-container flex flex-col gap-10 pb-10">
          <PageFaq items={MOON_PHASE_FAQS} includeJsonLd={false} />
          <CoreEnrichment content={MOON_PHASE_ENRICHMENT} faqJsonLd={false} />
        </div>
      </>
    );
  });
}
