// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import Link from "next/link";

import { FaqList } from "@/features/content/components/FaqList";
import { civilDateInZone, formatCivilClock } from "@/features/panchang/lib/civilTime";
import { loadCityPanchang } from "@/features/panchang/lib/fetchCityAlmanac";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { cityIndexJsonLd, pageUrl, type FaqItem } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { CORE_PANCHANG_CITIES } from "@/lib/seo/recoveryCore";
import { getAlmanacCity, type AlmanacCity } from "@/shared/config/cities";

const TITLE = "Today's Panchang by City";
const DESCRIPTION =
  "Index of indexable Panchang city pages for India, the Gulf, the UK, and North America, with each city’s IANA time zone, local date, and sunrise when the daily almanac is loaded.";

type RegionId = "india" | "gulf" | "uk" | "usa-canada";

const REGION_ORDER: { id: RegionId; label: string }[] = [
  { id: "india", label: "India" },
  { id: "gulf", label: "UAE" },
  { id: "uk", label: "United Kingdom" },
  { id: "usa-canada", label: "United States & Canada" },
];

function regionForCity(city: AlmanacCity): RegionId {
  const country = city.country.toLowerCase();
  if (country === "india") return "india";
  if (country.includes("united arab") || country.includes("oman")) return "gulf";
  if (country.includes("united kingdom") || country === "uk") return "uk";
  return "usa-canada";
}

const FAQS: FaqItem[] = [
  {
    question: "Why does each city have its own Panchang page?",
    answer:
      "Tithi, nakshatra, and sunrise are local. Delhi’s sunrise is not London’s, and a tithi that ends after midnight in India may still be the previous civil morning in California. Each city page locks coordinates and an IANA time zone so the five limbs match that place.",
  },
  {
    question: "Which date does “today” mean on a city page?",
    answer:
      "Today is the civil date in that city’s time zone, not UTC and not India Standard Time. A daily build that runs at 05:34 UTC can still be the previous evening in US Central and Pacific cities, which is why those pages keep their own local date.",
  },
  {
    question: "What do I open after I pick a city?",
    answer:
      "The city page lists tithi, nakshatra, yoga, karana, vaara, sunrise, and sunset, plus Rahu Kaal and Abhijit when the engine data is present. Use the Choghadiya city index if you need the day and night watch table for the same place.",
  },
];

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    canonical: "/panchang/cities",
  });
}

type CityRow = {
  city: AlmanacCity;
  localDate: string;
  sunrise: string | null;
  tithi: string | null;
};

async function loadRow(slug: (typeof CORE_PANCHANG_CITIES)[number]): Promise<CityRow | null> {
  const city = getAlmanacCity(slug);
  if (!city) return null;
  const localDate = civilDateInZone(city.timezone);
  const data = await loadCityPanchang(city, localDate, false, { requirePrebuilt: true });
  return {
    city,
    localDate,
    sunrise: data?.sunrise ? formatCivilClock(data.sunrise) : null,
    tithi: data?.tithi?.name ?? null,
  };
}

export default async function PanchangCitiesPage() {
  const rows = (await Promise.all(CORE_PANCHANG_CITIES.map((slug) => loadRow(slug)))).filter(
    (row): row is CityRow => row != null,
  );

  const byRegion = new Map<RegionId, CityRow[]>();
  for (const id of REGION_ORDER.map((region) => region.id)) byRegion.set(id, []);
  for (const row of rows) {
    byRegion.get(regionForCity(row.city))?.push(row);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd
        data={cityIndexJsonLd({
          name: TITLE,
          description: DESCRIPTION,
          path: "/panchang/cities",
          items: rows.map((row) => ({
            name: `${row.city.name}, ${row.city.country}`,
            url: pageUrl(`/panchang/${row.city.slug}`),
          })),
          faq: FAQS,
        })}
      />
      <header className="flex max-w-3xl flex-col gap-3">
        <h1 className="font-serif text-display-sm text-on-surface">{TITLE}</h1>
        <p className="text-body-md leading-relaxed text-on-surface-variant">{DESCRIPTION}</p>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          Panchang is the Hindu civil day for one place: tithi (lunar day), nakshatra (lunar mansion),
          yoga, karana, and vaara (weekday), bounded by local sunrise. This index links only the
          city URLs that stay indexable during the recovery freeze. Other city pages remain online
          for calculation, but they are not listed here.
        </p>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          Open a city for the full table. Use the Panchang hub if you need a custom date or a place
          that is not in this list. For the eight daytime and eight nighttime Choghadiya watches,
          use the Choghadiya city index instead of this Panchang directory.
        </p>
      </header>

      {REGION_ORDER.map(({ id, label }) => {
        const regionRows = byRegion.get(id) ?? [];
        if (regionRows.length === 0) return null;
        return (
          <section key={id} className="space-y-4">
            <h2 className="font-serif text-headline-md text-on-surface">{label}</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-body-sm">
                <thead>
                  <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
                    <th className="px-3 py-2">City</th>
                    <th className="px-3 py-2">Country</th>
                    <th className="px-3 py-2">Timezone</th>
                    <th className="px-3 py-2">Local date</th>
                    <th className="px-3 py-2">Sunrise</th>
                    <th className="px-3 py-2">Tithi</th>
                  </tr>
                </thead>
                <tbody>
                  {regionRows.map((row) => (
                    <tr key={row.city.slug} className="border-b border-outline-variant/70">
                      <td className="px-3 py-2">
                        <Link
                          href={`/panchang/${row.city.slug}`}
                          className="text-primary hover:text-primary-container"
                        >
                          {row.city.name}
                        </Link>
                      </td>
                      <td className="px-3 py-2 text-on-surface-variant">{row.city.country}</td>
                      <td className="px-3 py-2 font-mono text-label-sm">{row.city.timezone}</td>
                      <td className="px-3 py-2 font-mono text-label-sm">{row.localDate}</td>
                      <td className="px-3 py-2 font-mono text-label-sm">{row.sunrise ?? "—"}</td>
                      <td className="px-3 py-2 text-on-surface-variant">{row.tithi ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      <section className="max-w-3xl space-y-3">
        <h2 className="font-serif text-headline-md text-on-surface">How to read a city row</h2>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          Time zone is the IANA name stored for that city’s coordinates. Local date is “today” in
          that zone at build or request time. Sunrise and tithi appear when the prebuilt almanac
          JSON for that local date is present; a dash means the row is still a valid link and the
          city page can load the same fields in the browser.
        </p>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          Sunrise matters because many Panchang limbs are defined from one sunrise to the next, not
          from midnight. If you compare two cities, compare their local sunrise first, then the
          tithi and nakshatra that are running at that sunrise.
        </p>
      </section>

      <FaqList heading="City index FAQ" items={FAQS} />
      <p className="text-body-md">
        <Link href="/panchang" className="text-primary hover:text-primary-container">
          Back to the Panchang hub
        </Link>
        {" · "}
        <Link href="/panchang/choghadiya/cities" className="text-primary hover:text-primary-container">
          Choghadiya by city
        </Link>
      </p>
    </main>
  );
}
