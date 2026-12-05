// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { MoonPhaseWidget } from "@/features/widgets/MoonPhaseWidget";
import { loadMoonPhaseWidgetData } from "@/features/widgets/loadMoonPhaseWidget";
import { pageMetadata } from "@/lib/seo/pageMetadata";


export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Embeddable Moon Phase Widget",
    description:
      "A free iframe widget that shows today’s moon phase and moon sign for blogs, apps, and publisher sites — updates daily, no signup required.",
    canonical: "/widgets/moon-phase",
    noindex: true,
  });
}

export default async function MoonPhaseWidgetPage() {
  const data = await loadMoonPhaseWidgetData();
  return <MoonPhaseWidget data={data} />;
}
