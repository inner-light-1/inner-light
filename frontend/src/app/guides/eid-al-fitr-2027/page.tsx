// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { EidMoonSightingView } from "@/features/guides/components/EidMoonSightingView";
import { requireMoonSightingGuide } from "@/features/guides/content/moonSighting";
import { pageMetadata } from "@/lib/seo/pageMetadata";

const GUIDE = requireMoonSightingGuide("eid-al-fitr-2027");

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: GUIDE.metadataTitle },
    description: GUIDE.metadataDescription,
    canonical: `/guides/${GUIDE.slug}`,
    ogType: "article",
    noindex: true,
  });
}

export default function EidAlFitr2027Page() {
  return <EidMoonSightingView guide={GUIDE} />;
}
