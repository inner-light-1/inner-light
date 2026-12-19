// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { CalculatorHero, ReservedExplainer } from "@/features/content/components/CalculatorLanding";
import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { RAHU_KAAL_RELATED } from "@/features/learn/related";
import { PageAd } from "@/shared/components/PageAd";
import type { PanchangFormValue } from "@/features/panchang/components/PanchangForm";
import { PanchangView } from "@/features/panchang/components/PanchangView";
import {
  RAHU_KAAL_EXPLAINER_BODY,
  RAHU_KAAL_FAQS,
  RAHU_KAAL_SECTIONS,
} from "@/features/panchang/lib/explainer";
import { todayInKolkata } from "@/features/sky/lib/today";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { rahuKaalJsonLd } from "@/lib/seo/jsonld";

const TITLE = "Rahu Kaal Calculator · Inner Light";
const DESCRIPTION =
  "Calculate Rahu Kaal (Rahu Kala) for a date and place: the inauspicious weekday window from the same daily Panchang as sunrise and the other muhurta timings.";


export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: TITLE },
    description: DESCRIPTION,
    canonical: "/panchang/rahu-kaal",
  });
}

const HUB_DEFAULTS: PanchangFormValue = {
  date: todayInKolkata(),
  city: "",
  country: "",
  latitude: null,
  longitude: null,
};

export default function RahuKaalPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={rahuKaalJsonLd(RAHU_KAAL_FAQS)} />
      <CalculatorHero kicker="Panchang" title="Rahu Kaal" />
      <ReservedExplainer heading="What is Rahu Kaal?" body={RAHU_KAAL_EXPLAINER_BODY} />
      <PanchangView defaults={HUB_DEFAULTS} variant="rahu-kaal" />
      <EditorialSections sections={RAHU_KAAL_SECTIONS} />
      <FaqList items={RAHU_KAAL_FAQS} />
      <PageAd slot="lower" />
      <RelatedLinks links={RAHU_KAAL_RELATED} exclude="/panchang/rahu-kaal" />
    </main>
  );
}