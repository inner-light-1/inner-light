// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { AscendantGuide, ASCENDANT_GUIDE_FAQS } from "@/features/chart/components/AscendantGuide";
import { BirthChartView } from "@/features/chart/components/BirthChartView";
import { CalculatorRobotsNoindex } from "@/features/chart/components/CalculatorRobotsNoindex";
import { emptyBirthChartDefaults } from "@/features/chart/lib/parseBirthChartSearch";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { ascendantJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/pageMetadata";

const TITLE = "Ascendant Calculator — Rising Sign & Lagna from Birth Time";
const DESCRIPTION =
  "Compute your Ascendant (Rising sign / Lagna) from birth date, time, and place. Covers sidereal time, tropical vs Vedic naming, latitude timing tables, a Delhi worked example, and accuracy limits.";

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
      <JsonLd data={ascendantJsonLd(ASCENDANT_GUIDE_FAQS)} />
      <CalculatorRobotsNoindex />
      <BirthChartView defaults={emptyBirthChartDefaults("vedic")} variant="ascendant" />
      <AscendantGuide />
    </>
  );
}
