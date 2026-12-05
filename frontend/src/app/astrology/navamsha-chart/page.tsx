// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { BirthChartView } from "@/features/chart/components/BirthChartView";
import { CalculatorRobotsNoindex } from "@/features/chart/components/CalculatorRobotsNoindex";
import { NAVAMSHA_FAQS } from "@/features/chart/lib/explainer";
import { emptyBirthChartDefaults } from "@/features/chart/lib/parseBirthChartSearch";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { navamshaJsonLd } from "@/lib/seo/jsonld";

const TITLE = "Navamsha Chart";
const DESCRIPTION =
  "Calculate a Navamsha (D9) chart from birth date, time, and place: sign-only D9 placements with the D1 Kundli for comparison.";

// Static export: no searchParams. Share/query URLs are noindexed client-side.
export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: TITLE },
    description: DESCRIPTION,
    canonical: "/astrology/navamsha-chart",
  });
}

export default function NavamshaChartPage() {
  return (
    <>
      <JsonLd data={navamshaJsonLd(NAVAMSHA_FAQS)} />
      <CalculatorRobotsNoindex />
      {/* BirthChartView applies share-link query from window.location after mount. */}
      <BirthChartView defaults={emptyBirthChartDefaults("vedic")} variant="navamsha" />
    </>
  );
}
