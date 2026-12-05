// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { BirthChartView } from "@/features/chart/components/BirthChartView";
import { CalculatorRobotsNoindex } from "@/features/chart/components/CalculatorRobotsNoindex";
import { PageFaq } from "@/features/content/components/PageFaq";
import { WESTERN_NATAL_FAQS } from "@/features/content/lib/toolFaqs";
import { emptyBirthChartDefaults } from "@/features/chart/lib/parseBirthChartSearch";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { westernNatalJsonLd } from "@/lib/seo/jsonld";

const TITLE = "Free Natal Chart Calculator";
const DESCRIPTION =
  "Your tropical Natal Chart: sign placements, houses from your rising sign, and major aspects, calculated instantly from your birth details.";

// Static export: no searchParams. Share/query URLs are noindexed client-side.
export function generateMetadata(): Metadata {
  return pageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    canonical: "/astrology/western-natal-chart",
  });
}

export default function WesternNatalChartPage() {
  return (
    <>
      <JsonLd data={westernNatalJsonLd(WESTERN_NATAL_FAQS)} />
      <CalculatorRobotsNoindex />
      <BirthChartView defaults={emptyBirthChartDefaults("western")} variant="western-natal" />
      <div className="mx-auto px-4 pb-10">
        <PageFaq items={WESTERN_NATAL_FAQS} includeJsonLd={false} />
      </div>
    </>
  );
}
