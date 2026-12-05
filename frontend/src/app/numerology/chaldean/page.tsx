// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { CalculatorHero, ReservedExplainer } from "@/features/content/components/CalculatorLanding";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { ChaldeanLetterTable } from "@/features/numerology/chaldean/ChaldeanLetterTable";
import {
  CHALDEAN_DESCRIPTION,
  CHALDEAN_EXPLAINER,
  CHALDEAN_FAQS,
  CHALDEAN_RELATED,
  CHALDEAN_TITLE,
} from "@/features/numerology/chaldean/content";
import { NumerologyView } from "@/features/numerology/components/NumerologyView";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { faqPageJsonLd, jsonLdDocument, pageUrl, webApplicationJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { PageAd } from "@/shared/components/PageAd";
import { site } from "@/shared/config/site";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: CHALDEAN_TITLE },
    description: CHALDEAN_DESCRIPTION,
    canonical: "/numerology/chaldean",
  });
}

export default function ChaldeanNumerologyPage() {
  const jsonLd = jsonLdDocument([
    webApplicationJsonLd({
      name: `${site.name} Chaldean Numerology Calculator`,
      url: pageUrl("/numerology/chaldean"),
      description: CHALDEAN_DESCRIPTION,
    }),
    faqPageJsonLd(CHALDEAN_FAQS),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={jsonLd} />
      <CalculatorHero kicker="Numerology" title="Chaldean (Cheiro)" />
      <ReservedExplainer heading="What Chaldean numerology is" body={CHALDEAN_EXPLAINER} />
      <ChaldeanLetterTable />
      <NumerologyView defaults={{ system: "chaldean" }}>
        <PageAd slot="upper" id="calculator-after-result" />
        <PageAd slot="middle" />
        <FaqList items={CHALDEAN_FAQS} />
        <PageAd slot="lower" />
        <RelatedLinks links={CHALDEAN_RELATED} page="numerology" exclude="/numerology/chaldean" />
      </NumerologyView>
    </main>
  );
}
