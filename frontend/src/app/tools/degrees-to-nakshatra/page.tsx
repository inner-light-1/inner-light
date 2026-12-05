import type { Metadata } from "next";

import { CalculatorHero, ReservedExplainer } from "@/features/content/components/CalculatorLanding";
import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { CoreEnrichment } from "@/features/content/recoveryEnrichment/CoreEnrichment";
import { DEGREES_TO_NAKSHATRA_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/degreesToNakshatra";
import {
  DEGREES_TO_NAKSHATRA_DESCRIPTION,
  DEGREES_TO_NAKSHATRA_EXPLAINER,
  DEGREES_TO_NAKSHATRA_FAQS,
  DEGREES_TO_NAKSHATRA_RELATED,
  DEGREES_TO_NAKSHATRA_SECTIONS,
  DEGREES_TO_NAKSHATRA_TITLE,
} from "@/features/tools/degreesToNakshatra/content";
import { DegreesToNakshatraView } from "@/features/tools/degreesToNakshatra/DegreesToNakshatraView";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { faqPageJsonLd, jsonLdDocument, pageUrl, webApplicationJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { PageAd } from "@/shared/components/PageAd";
import { site } from "@/shared/config/site";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: DEGREES_TO_NAKSHATRA_TITLE },
    description: DEGREES_TO_NAKSHATRA_DESCRIPTION,
    canonical: "/tools/degrees-to-nakshatra",
  });
}

export default function DegreesToNakshatraPage() {
  const jsonLd = jsonLdDocument([
    webApplicationJsonLd({
      name: `${site.name} Degrees to Nakshatra Converter`,
      url: pageUrl("/tools/degrees-to-nakshatra"),
      description: DEGREES_TO_NAKSHATRA_DESCRIPTION,
    }),
    faqPageJsonLd([...DEGREES_TO_NAKSHATRA_FAQS, ...DEGREES_TO_NAKSHATRA_ENRICHMENT.faqs]),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={jsonLd} />
      <CalculatorHero kicker="Vedic tools" title="Degrees to Nakshatra" />
      <ReservedExplainer heading="What this converter does" body={DEGREES_TO_NAKSHATRA_EXPLAINER} />
      <DegreesToNakshatraView>
        <PageAd slot="upper" id="calculator-after-result" />
        <EditorialSections sections={DEGREES_TO_NAKSHATRA_SECTIONS} />
        <FaqList items={DEGREES_TO_NAKSHATRA_FAQS} />
        <PageAd slot="lower" />
        <RelatedLinks
          links={DEGREES_TO_NAKSHATRA_RELATED}
          exclude="/tools/degrees-to-nakshatra"
        />
      </DegreesToNakshatraView>
      <CoreEnrichment content={DEGREES_TO_NAKSHATRA_ENRICHMENT} faqJsonLd={false} />
    </main>
  );
}
