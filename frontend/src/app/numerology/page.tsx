// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { PageAd } from "@/shared/components/PageAd";
import { PageFaq } from "@/features/content/components/PageFaq";
import { NUMEROLOGY_FAQS } from "@/features/content/lib/toolFaqs";
import { NumerologyEducation } from "@/features/numerology/components/NumerologyEducation";
import { NumerologyView } from "@/features/numerology/components/NumerologyView";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { numerologyJsonLd } from "@/lib/seo/jsonld";


const TITLE = "Free Numerology Calculator: Life Path, Destiny & Soul Urge";
const DESCRIPTION =
  "Your full numerology profile from your name and birth date, Pythagorean or Chaldean, with clear explanations for each number.";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    canonical: "/numerology",
  });
}

export default function NumerologyPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={numerologyJsonLd(NUMEROLOGY_FAQS)} />
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
            Pythagorean and Cheiro Chaldean
          </p>
          <h1 className="mt-1 font-serif text-display-lg text-on-surface">Numerology</h1>
          <p className="mt-2 text-body-md text-on-surface-variant">
            Calculated from the solar calendar date of birth and the letters of the name. Birth-day
            number, Life Path, Destiny, Soul Urge, Personality, Maturity, pinnacles, challenges,
            personal cycles, and a Lo Shu grid. Choose Pythagorean or Chaldean for the letter chart.
          </p>
        </div>
        <p className="shrink-0 rounded-lg bg-surface-container-low px-4 py-2 font-mono text-body-sm text-on-surface-variant">
          Pythagorean 1–9 · Cheiro 1–8
        </p>
      </div>
      <NumerologyView>
        <PageAd slot="upper" id="calculator-after-result" />
        <PageAd slot="middle" />
        <NumerologyEducation />
      </NumerologyView>
      <PageFaq items={NUMEROLOGY_FAQS} includeJsonLd={false} />
    </main>
  );
}
