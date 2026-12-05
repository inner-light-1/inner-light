// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import type { AlmanacCity } from "@/shared/config/cities";

import type { JsonLdNode } from "@/lib/seo/jsonld";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { PageAd } from "@/shared/components/PageAd";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { CHOGHADIYA_CITIES_RELATED, PANCHANG_CITIES_RELATED } from "@/features/learn/related";

type AlmanacCityIndexProps = {
  current: "panchang" | "choghadiya";
  title: string;
  description: string;
  cities: readonly AlmanacCity[];
  hrefFor: (slug: string) => string;
  jsonLd?: JsonLdNode;
};

/**
 * City directory linked from hubs. Only pass indexable cities so Google
 * discovers winners from an indexable hub, not from day-variant leftovers.
 */
export function AlmanacCityIndex({
  current,
  title,
  description,
  cities,
  hrefFor,
  jsonLd,
}: AlmanacCityIndexProps) {
  return (
    <main className="min-h-screen w-full bg-surface">
      <div className="shell-container flex flex-col gap-10 py-8">
        {jsonLd ? <JsonLd data={jsonLd} /> : null}
        <header className="max-w-3xl">
          <h1 className="font-serif text-display-lg text-on-surface">{title}</h1>
          <p className="mt-2 text-body-md text-on-surface-variant">{description}</p>
        </header>
        <PageAd slot="upper" />
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {cities.map((city) => (
            <li key={city.slug}>
              <Link
                href={hrefFor(city.slug)}
                className="flex flex-col gap-1 border border-outline-variant bg-surface-container-lowest p-4 hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span className="font-serif text-title-lg text-on-surface">{city.name}</span>
                <span className="text-body-sm text-on-surface-variant">{city.country}</span>
              </Link>
            </li>
          ))}
        </ul>
        <PageAd slot="middle" />
        <PageAd slot="lower" />
        <RelatedLinks
          links={current === "panchang" ? PANCHANG_CITIES_RELATED : CHOGHADIYA_CITIES_RELATED}
        />
      </div>
    </main>
  );
}
