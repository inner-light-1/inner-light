// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { CalculatorHero, ReservedExplainer } from "@/features/content/components/CalculatorLanding";
import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { ABHIJIT_RELATED } from "@/features/learn/related";
import { PageAd } from "@/shared/components/PageAd";
import type { PanchangFormValue } from "@/features/panchang/components/PanchangForm";
import { PanchangView } from "@/features/panchang/components/PanchangView";
import { AbhijitDiasporaBlock } from "@/features/panchang/components/DiasporaTodayTables";
import {
  ABHIJIT_EXPLAINER_BODY,
  ABHIJIT_FAQS,
  ABHIJIT_SECTIONS,
} from "@/features/panchang/lib/explainer";
import { todayInKolkata } from "@/features/sky/lib/today";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { abhijitMuhurtaJsonLd } from "@/lib/seo/jsonld";

const TITLE = "Abhijit Muhurta Today: USA, UK & India";
const DESCRIPTION =
  "Today’s Abhijit Muhurta for US, UK, Canada, UAE and India cities: the midday window from local sunrise and sunset, not a converted Delhi clock.";


export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: TITLE },
    description: DESCRIPTION,
    canonical: "/panchang/abhijit-muhurta",
  });
}

export default function AbhijitMuhurtaPage() {
  const today = todayInKolkata();
  const defaults: PanchangFormValue = {
    date: today,
    city: "",
    country: "",
    latitude: null,
    longitude: null,
  };
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={abhijitMuhurtaJsonLd(ABHIJIT_FAQS)} />
      <CalculatorHero kicker="Panchang" title="Abhijit Muhurta" />
      <ReservedExplainer heading="What is Abhijit Muhurta?" body={ABHIJIT_EXPLAINER_BODY} />
      <PanchangView defaults={defaults} todayIso={today} variant="abhijit-muhurta" />
      <AbhijitDiasporaBlock />
      <EditorialSections sections={ABHIJIT_SECTIONS} />
      <FaqList items={ABHIJIT_FAQS} />
      <PageAd slot="lower" />
      <RelatedLinks links={ABHIJIT_RELATED} exclude="/panchang/abhijit-muhurta" />
    </main>
  );
}