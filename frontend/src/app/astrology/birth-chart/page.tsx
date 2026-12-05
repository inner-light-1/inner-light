// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { BirthChartView } from "@/features/chart/components/BirthChartView";
import { CalculatorRobotsNoindex } from "@/features/chart/components/CalculatorRobotsNoindex";
import { PageFaq } from "@/features/content/components/PageFaq";
import { VEDIC_CHART_FAQS } from "@/features/content/lib/toolFaqs";
import { emptyBirthChartDefaults } from "@/features/chart/lib/parseBirthChartSearch";
import { TodaysSkyFallback, TodaysSkySection } from "@/features/sky/components/TodaysSkySection";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { birthChartJsonLd } from "@/lib/seo/jsonld";

const TITLE = "Free Vedic Birth Chart (Kundli) Calculator";
const DESCRIPTION =
  "Enter your birth date, time, and place for your full Vedic D1 Kundli, planetary positions, nakshatra, and current dasha, calculated from real ephemeris data.";

// Static export: no searchParams. Share/query URLs are noindexed client-side.
export function generateMetadata(): Metadata {
  return pageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    canonical: "/astrology/birth-chart",
  });
}

export default function BirthChartPage() {
  return (
    <>
      <JsonLd data={birthChartJsonLd(VEDIC_CHART_FAQS)} />
      <CalculatorRobotsNoindex />
      <BirthChartView defaults={emptyBirthChartDefaults("vedic")}>
        <Suspense fallback={<TodaysSkyFallback />}>
          <TodaysSkySection />
        </Suspense>
      </BirthChartView>
      <div className="mx-auto px-4 pb-10">
        <PageFaq items={VEDIC_CHART_FAQS} includeJsonLd={false} />
      </div>
    </>
  );
}
