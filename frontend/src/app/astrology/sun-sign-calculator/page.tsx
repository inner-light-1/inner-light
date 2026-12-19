// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { BirthChartView } from "@/features/chart/components/BirthChartView";
import { CalculatorRobotsNoindex } from "@/features/chart/components/CalculatorRobotsNoindex";
import { SUN_SIGN_FAQS } from "@/features/chart/lib/explainer";
import { emptyBirthChartDefaults } from "@/features/chart/lib/parseBirthChartSearch";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { sunSignJsonLd } from "@/lib/seo/jsonld";

const TITLE = "Sun Sign Calculator · Inner Light";
const DESCRIPTION =
  "Calculate your Sun sign from birth date, time, and place: tropical Sun from the Western natal chart, with the sidereal Vedic Sun for comparison.";

// Static export: no searchParams. Share/query URLs are noindexed client-side.
export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: TITLE },
    description: DESCRIPTION,
    canonical: "/astrology/sun-sign-calculator",
  });
}

export default function SunSignCalculatorPage() {
  return (
    <>
      <JsonLd data={sunSignJsonLd(SUN_SIGN_FAQS)} />
      <CalculatorRobotsNoindex />
      {/* BirthChartView applies share-link query from window.location after mount. */}
      <BirthChartView defaults={emptyBirthChartDefaults("western")} variant="sun-sign" />
    </>
  );
}
