// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import type { AlmanacCity } from "@/shared/config/cities";
import { nearbyAlmanacCities } from "@/shared/config/nearbyCities";

type NearbyCitiesProps = {
  current: "panchang" | "choghadiya";
  city: AlmanacCity;
};

export function NearbyCities({ current, city }: NearbyCitiesProps) {
  const nearby = nearbyAlmanacCities(city, 3, current);
  if (nearby.length === 0) return null;

  const hrefFor = (slug: string) =>
    current === "panchang" ? `/panchang/${slug}` : `/panchang/choghadiya/${slug}`;

  return (
    <section className="border-t border-outline-variant pt-8">
      <h2 className="font-serif text-headline-md text-on-surface">Nearby cities</h2>
      <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {nearby.map((item) => (
          <li key={item.slug}>
            <Link
              href={hrefFor(item.slug)}
              className="flex flex-col gap-1 border border-outline-variant bg-surface-container-lowest p-4 hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="font-serif text-title-lg text-on-surface">{item.name}</span>
              <span className="text-body-sm text-on-surface-variant">{item.country}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
