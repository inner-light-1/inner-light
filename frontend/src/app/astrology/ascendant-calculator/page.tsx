// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { BirthChartView } from "@/features/chart/components/BirthChartView";
import { CalculatorRobotsNoindex } from "@/features/chart/components/CalculatorRobotsNoindex";
import { ASCENDANT_FAQS } from "@/features/chart/lib/explainer";
import { emptyBirthChartDefaults } from "@/features/chart/lib/parseBirthChartSearch";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { ascendantJsonLd } from "@/lib/seo/jsonld";

const TITLE = "Ascendant Calculator";
const DESCRIPTION =
  "Calculate your Ascendant (Lagna) from birth date, time, and place: Vedic Lagna with Nakshatra, and the tropical rising sign from the same birth.";

// Static export: no searchParams. Share/query URLs are noindexed client-side.
export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: TITLE },
    description: DESCRIPTION,
    canonical: "/astrology/ascendant-calculator",
  });
}

export default function AscendantCalculatorPage() {
  return (
    <>
      <JsonLd data={ascendantJsonLd(ASCENDANT_FAQS)} />
      <CalculatorRobotsNoindex />
      {/* BirthChartView applies share-link query from window.location after mount. */}
      <BirthChartView defaults={emptyBirthChartDefaults("vedic")} variant="ascendant" />
    </>
  );
}
