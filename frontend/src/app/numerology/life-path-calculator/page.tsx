import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { CalculatorHero, ReservedExplainer } from "@/features/content/components/CalculatorLanding";
import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { CoreEnrichment } from "@/features/content/recoveryEnrichment/CoreEnrichment";
import { LIFE_PATH_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/lifePath";
import { PageAd } from "@/shared/components/PageAd";
import { NumerologyView } from "@/features/numerology/components/NumerologyView";
import {
  LIFE_PATH_EXPLAINER_BODY,
  LIFE_PATH_FAQS,
  LIFE_PATH_SECTIONS,
} from "@/features/numerology/lib/explainer";
import { LIFE_PATH_RELATED } from "@/features/learn/related";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { lifePathJsonLd } from "@/lib/seo/jsonld";

const TITLE = "Life Path Calculator · Inner Light";
const DESCRIPTION =
  "Calculate your Life Path number (Bhagyank) from your birth date: the digit sum of the full date, with master numbers 11, 22, and 33 kept when they appear.";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: TITLE },
    description: DESCRIPTION,
    canonical: "/numerology/life-path-calculator",
  });
}

export default function LifePathCalculatorPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={lifePathJsonLd([...LIFE_PATH_FAQS, ...LIFE_PATH_ENRICHMENT.faqs])} />
      <CalculatorHero kicker="Numerology" title="Life Path" />
      <ReservedExplainer heading="What is a Life Path number?" body={LIFE_PATH_EXPLAINER_BODY} />
      <NumerologyView variant="life-path">
        <PageAd slot="upper" id="calculator-after-result" />
        <PageAd slot="middle" />
        <EditorialSections sections={LIFE_PATH_SECTIONS} />
        <FaqList items={LIFE_PATH_FAQS} />
        <PageAd slot="lower" />
        <RelatedLinks links={LIFE_PATH_RELATED} page="lifePath" exclude="/numerology/life-path-calculator" />
      </NumerologyView>
      <CoreEnrichment content={LIFE_PATH_ENRICHMENT} faqJsonLd={false} />
    </main>
  );
}
