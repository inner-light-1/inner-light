// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { RetrogradesWidget } from "@/features/widgets/RetrogradesWidget";
import { loadRetrogradesWidgetData } from "@/features/widgets/loadRetrogradesWidget";
import { pageMetadata } from "@/lib/seo/pageMetadata";


export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Embeddable Retrograde Planets Widget",
    description:
      "A free iframe widget listing which planets are retrograde today, for astrology blogs and publisher pages that want a live sky status without hosting the calculation.",
    canonical: "/widgets/retrogrades",
    noindex: true,
  });
}

export default async function RetrogradesWidgetPage() {
  const data = await loadRetrogradesWidgetData();
  return <RetrogradesWidget data={data} />;
}
