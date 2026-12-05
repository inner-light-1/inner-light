// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { ALMANAC_CITIES } from "@/shared/config/cities";

import { AlmanacCityIndex } from "@/features/marketing/components/AlmanacCityIndex";
import { isChoghadiyaIndexCity } from "@/lib/seo/indexPolicy";
import { cityIndexJsonLd, pageUrl } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/pageMetadata";

const INDEXABLE_CITIES = ALMANAC_CITIES.filter((city) => isChoghadiyaIndexCity(city.slug));

const TITLE = "Today's Choghadiya by City";
const DESCRIPTION = `Look up today’s choghadiya timings for ${INDEXABLE_CITIES.length} cities across India and diaspora hubs, with day and night muhurta windows from each city’s sunrise and sunset.`;

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    canonical: "/panchang/choghadiya/cities",
  });
}

export default function ChoghadiyaCitiesPage() {
  return (
    <AlmanacCityIndex
      current="choghadiya"
      title={TITLE}
      description={DESCRIPTION}
      cities={INDEXABLE_CITIES}
      hrefFor={(slug) => `/panchang/choghadiya/${slug}`}
      jsonLd={cityIndexJsonLd({
        name: TITLE,
        description: DESCRIPTION,
        path: "/panchang/choghadiya/cities",
        items: INDEXABLE_CITIES.map((city) => ({
          name: `${city.name}, ${city.country}`,
          url: pageUrl(`/panchang/choghadiya/${city.slug}`),
        })),
      })}
    />
  );
}
