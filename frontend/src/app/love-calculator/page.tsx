// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { LoveCalculatorView } from "@/features/love-calculator/LoveCalculatorView";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { jsonLdDocument, pageUrl, webApplicationJsonLd } from "@/lib/seo/jsonld";
import { site } from "@/shared/config/site";

const TITLE = "Free Love Calculator by Name";
const DESCRIPTION =
  "Enter two names for a playful 0–100% love score and a few sub-scores. Entertainment only — not sun-sign compatibility or a synastry chart.";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    canonical: "/love-calculator",
  });
}

export default function LoveCalculatorPage() {
  return (
    <>
      <JsonLd
        data={jsonLdDocument([
          webApplicationJsonLd({
            name: `${site.name} Love Calculator`,
            url: pageUrl("/love-calculator"),
            description: DESCRIPTION,
          }),
        ])}
      />
      <LoveCalculatorView />
    </>
  );
}
