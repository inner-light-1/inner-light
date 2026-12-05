import type { Metadata } from "next";

import { SkyStatusWidget } from "@/features/widgets/SkyStatusWidget";
import { loadSkyStatusWidgetData } from "@/features/widgets/loadSkyStatusWidget";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Embeddable Moon Phase and Mercury Status Widget",
    description:
      "A free iframe widget showing today’s moon phase and whether Mercury is retrograde or direct, with the next station date. Embed instructions live at /embed.",
    canonical: "/widgets/sky-status",
    noindex: true,
  });
}

export default async function SkyStatusWidgetPage() {
  const data = await loadSkyStatusWidgetData();
  return <SkyStatusWidget data={data} />;
}
