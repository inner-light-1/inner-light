// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { CalculatorHero, ReservedExplainer } from "@/features/content/components/CalculatorLanding";
import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import {
  PLANETARY_POSITIONS_DESCRIPTION,
  PLANETARY_POSITIONS_EXPLAINER,
  PLANETARY_POSITIONS_FAQS,
  PLANETARY_POSITIONS_RELATED,
  PLANETARY_POSITIONS_SECTIONS,
  PLANETARY_POSITIONS_TITLE,
} from "@/features/tools/planetaryPositions/content";
import { PlanetaryPositionsView } from "@/features/tools/planetaryPositions/PlanetaryPositionsView";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { faqPageJsonLd, jsonLdDocument, pageUrl, webApplicationJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { PageAd } from "@/shared/components/PageAd";
import { site } from "@/shared/config/site";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: PLANETARY_POSITIONS_TITLE },
    description: PLANETARY_POSITIONS_DESCRIPTION,
    canonical: "/tools/planetary-positions",
  });
}

export default function PlanetaryPositionsPage() {
  const jsonLd = jsonLdDocument([
    webApplicationJsonLd({
      name: `${site.name} Planetary Positions Calculator`,
      url: pageUrl("/tools/planetary-positions"),
      description: PLANETARY_POSITIONS_DESCRIPTION,
    }),
    faqPageJsonLd(PLANETARY_POSITIONS_FAQS),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={jsonLd} />
      <CalculatorHero kicker="Vedic tools" title="Planetary Positions" />
      <ReservedExplainer heading="Sidereal positions for a moment" body={PLANETARY_POSITIONS_EXPLAINER} />
      <PlanetaryPositionsView>
        <PageAd slot="upper" id="calculator-after-result" />
        <EditorialSections sections={PLANETARY_POSITIONS_SECTIONS} />
        <FaqList items={PLANETARY_POSITIONS_FAQS} />
        <PageAd slot="lower" />
        <RelatedLinks links={PLANETARY_POSITIONS_RELATED} exclude="/tools/planetary-positions" />
      </PlanetaryPositionsView>
    </main>
  );
}
