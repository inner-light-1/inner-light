// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { PageFaq } from "@/features/content/components/PageFaq";
import { MOON_PHASE_FAQS } from "@/features/content/lib/toolFaqs";
import { loadDailyPositions } from "@/features/daily/loadDaily";
import { MoonPhaseView } from "@/features/daily/MoonPhaseView";
import { renderIsrPage } from "@/shared/api/isrPage";


export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Moon Phase Today",
    description:
      "The Moon phase today, with illumination, age and the date of the next New Moon, Full Moon and quarter.",
    canonical: "/astrology/moon-phase",
    ogType: "article",
  });
}

export default async function MoonPhasePage() {
  return renderIsrPage(async () => {
    const sky = await loadDailyPositions();
    return (
      <>
        <MoonPhaseView sky={sky} />
        <div className="shell-container pb-10">
          <PageFaq items={MOON_PHASE_FAQS} includeJsonLd={false} />
        </div>
      </>
    );
  });
}
