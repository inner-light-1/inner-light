// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { PageAd } from "@/shared/components/PageAd";
import { DashaEducation } from "@/features/dasha/components/DashaEducation";
import { DashaViewFromUrl } from "@/features/dasha/components/DashaViewFromUrl";
import { DASHA_FAQS } from "@/features/dasha/lib/explainer";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { dashaJsonLd } from "@/lib/seo/jsonld";

const TITLE = "Vimshottari Dasha Calculator";
const DESCRIPTION =
  "Your 120-year planetary period timeline from your natal Moon, Mahadasha through Pratyantardasha, calculated from your exact birth details.";

// Static export: no searchParams. Share/query URLs are noindexed client-side.
export function generateMetadata(): Metadata {
  return pageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    canonical: "/astrology/dasha",
  });
}

export default function DashaPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={dashaJsonLd(DASHA_FAQS)} />
      <div className="max-w-3xl">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
          Vedic timing
        </p>
        <h1 className="mt-1 font-serif text-display-lg text-on-surface">Vimshottari Dasha</h1>
        <p className="mt-2 text-body-md text-on-surface-variant">
          The 120-year planetary periods counted from the Moon’s Nakshatra at birth. Enter date,
          time, and place. The page returns the Mahadasha sequence, the Antardashas of the period
          that is running now, and the Pratyantardashas inside that sub-period.
        </p>
      </div>
      <DashaViewFromUrl />
      <PageAd slot="upper" id="calculator-after-result" />
      <PageAd slot="middle" />
      <DashaEducation />
    </main>
  );
}
