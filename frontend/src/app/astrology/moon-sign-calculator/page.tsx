// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { BirthChartView } from "@/features/chart/components/BirthChartView";
import { CalculatorRobotsNoindex } from "@/features/chart/components/CalculatorRobotsNoindex";
import { PageFaq } from "@/features/content/components/PageFaq";
import { MOON_SIGN_FAQS } from "@/features/content/lib/toolFaqs";
import { emptyBirthChartDefaults } from "@/features/chart/lib/parseBirthChartSearch";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { moonSignJsonLd } from "@/lib/seo/jsonld";

const TITLE = "Moon Sign Calculator · Inner Light";
const DESCRIPTION =
  "Calculate your Moon sign and Nakshatra from birth date, time, and place: sidereal Moon from the Vedic Kundli, with the tropical Moon for comparison.";

// Static export: no searchParams. Share/query URLs are noindexed client-side.
export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: TITLE },
    description: DESCRIPTION,
    canonical: "/astrology/moon-sign-calculator",
  });
}

export default function MoonSignCalculatorPage() {
  return (
    <>
      <JsonLd data={moonSignJsonLd(MOON_SIGN_FAQS)} />
      <CalculatorRobotsNoindex />
      {/* BirthChartView applies share-link query from window.location after mount. */}
      <BirthChartView defaults={emptyBirthChartDefaults("vedic")} variant="moon-sign" />
      <div className="mx-auto px-4 pb-10">
        <PageFaq items={MOON_SIGN_FAQS} includeJsonLd={false} />
      </div>
    </>
  );
}
