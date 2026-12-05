// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { FestivalWidget } from "@/features/widgets/FestivalWidget";
import {
  loadFestivalWidgetCatalog,
  loadFestivalWidgetData,
} from "@/features/widgets/loadFestivalWidget";
import { pageMetadata } from "@/lib/seo/pageMetadata";


export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Embeddable Festival Countdown Widget",
    description:
      "A free iframe widget that shows the next Hindu festival date and countdown for blogs and community sites, driven from Inner Light’s festival calendar.",
    canonical: "/widgets/festival",
    noindex: true,
  });
}

export default function FestivalWidgetPage() {
  return (
    <FestivalWidget data={loadFestivalWidgetData()} catalog={loadFestivalWidgetCatalog()} />
  );
}
