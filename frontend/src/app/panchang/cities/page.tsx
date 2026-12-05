// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { ALMANAC_CITIES } from "@/shared/config/cities";

import { AlmanacCityIndex } from "@/features/marketing/components/AlmanacCityIndex";
import { isPanchangIndexCity } from "@/lib/seo/indexPolicy";
import { cityIndexJsonLd, pageUrl } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/pageMetadata";

const INDEXABLE_CITIES = ALMANAC_CITIES.filter((city) => isPanchangIndexCity(city.slug));

const TITLE = "Today's Panchang by City";
const DESCRIPTION = `Look up today’s Vedic panchang for ${INDEXABLE_CITIES.length} cities across India and diaspora hubs, with Tithi, Nakshatra, sunrise, and local muhurta windows for each place.`;

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    canonical: "/panchang/cities",
  });
}

export default function PanchangCitiesPage() {
  return (
    <AlmanacCityIndex
      current="panchang"
      title={TITLE}
      description={DESCRIPTION}
      cities={INDEXABLE_CITIES}
      hrefFor={(slug) => `/panchang/${slug}`}
      jsonLd={cityIndexJsonLd({
        name: TITLE,
        description: DESCRIPTION,
        path: "/panchang/cities",
        items: INDEXABLE_CITIES.map((city) => ({
          name: `${city.name}, ${city.country}`,
          url: pageUrl(`/panchang/${city.slug}`),
        })),
      })}
    />
  );
}
