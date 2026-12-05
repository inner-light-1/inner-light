// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { PageAd } from "@/shared/components/PageAd";
import { SynastryEducation } from "@/features/synastry/components/SynastryEducation";
import { SynastryView } from "@/features/synastry/components/SynastryView";
import { PageFaq } from "@/features/content/components/PageFaq";
import { SYNASTRY_FAQS } from "@/features/content/lib/toolFaqs";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { synastryJsonLd } from "@/lib/seo/jsonld";

const TITLE = "Free Synastry Chart: Relationship Compatibility";
const DESCRIPTION =
  "Compare two birth charts: major aspects, Ashta Koota score from the Moons, and both full Vedic Kundlis side by side.";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    canonical: "/astrology/synastry",
  });
}

export default function SynastryPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={synastryJsonLd(SYNASTRY_FAQS)} />
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
            Two-chart comparison
          </p>
          <h1 className="mt-1 font-serif text-display-lg text-on-surface">Synastry</h1>
          <p className="mt-2 text-body-md text-on-surface-variant">
            Compare two birth charts: major aspects between the tropical nativities, Ashta Koota
            from the two Moons, Mangal Dosha from each Kundli, and both D1 drawings. House overlays
            and Mars counts appear only when that person’s birth time is known.
          </p>
        </div>
        <p className="shrink-0 rounded-lg bg-surface-container-low px-4 py-2 font-mono text-body-sm text-on-surface-variant">
          36-Guna · Ashta Koota
        </p>
      </div>
      <SynastryView>
        <PageAd slot="upper" id="calculator-after-result" />
        <PageAd slot="middle" />
        <SynastryEducation />
      </SynastryView>
      <PageFaq items={SYNASTRY_FAQS} includeJsonLd={false} />
    </main>
  );
}
