// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { PageFaq } from "@/features/content/components/PageFaq";
import { RETROGRADE_FAQS } from "@/features/content/lib/toolFaqs";
import { loadDailyWesternPlanets } from "@/features/daily/loadDaily";
import { RetrogradesView } from "@/features/daily/RetrogradesView";
import { renderIsrPage } from "@/shared/api/isrPage";


export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Planets Retrograde Today",
    description:
      "See which planets are retrograde today, the next station-direct dates, and the 2027 Mercury retrograde windows in tropical signs.",
    canonical: "/astrology/retrogrades-today",
    ogType: "article",
  });
}

export default async function RetrogradesTodayPage() {
  return renderIsrPage(async () => {
    const sky = await loadDailyWesternPlanets();
    return (
      <>
        <RetrogradesView sky={sky} />
        <div className="shell-container pb-10">
          <PageFaq items={RETROGRADE_FAQS} includeJsonLd={false} />
        </div>
      </>
    );
  });
}
