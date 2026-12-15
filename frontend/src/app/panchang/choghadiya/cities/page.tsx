// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import Link from "next/link";

import { FaqList } from "@/features/content/components/FaqList";
import {
  civilDateInZone,
  formatCivilClock,
  formatTimeWindow,
} from "@/features/panchang/lib/civilTime";
import { loadCityChoghadiya, loadCityPanchang } from "@/features/panchang/lib/fetchCityAlmanac";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { cityIndexJsonLd, pageUrl, type FaqItem } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { shouldIndex } from "@/lib/seo/indexPolicy";
import { CORE_CHOGHADIYA_CITIES } from "@/lib/seo/recoveryCore";
import { getAlmanacCity, type AlmanacCity } from "@/shared/config/cities";

const TITLE = "Today's Choghadiya by City";
const DESCRIPTION =
  "Index of sixteen indexable Choghadiya city tables — UAE/Oman, India, USA, Canada, UK, and AU/NZ — with timezone, today’s sunrise, and the first Amrit slot.";

type RegionId = "uae-oman" | "india" | "usa" | "canada" | "uk" | "au-nz";

const REGION_ORDER: { id: RegionId; label: string }[] = [
  { id: "uae-oman", label: "UAE & Oman" },
  { id: "india", label: "India" },
  { id: "usa", label: "United States" },
  { id: "canada", label: "Canada" },
  { id: "uk", label: "United Kingdom" },
  { id: "au-nz", label: "Australia & New Zealand" },
];

function regionForCity(city: AlmanacCity): RegionId {
  const c = city.country.toLowerCase();
  if (c.includes("united arab") || c.includes("oman")) return "uae-oman";
  if (c === "india") return "india";
  if (c.includes("united states") || c === "usa") return "usa";
  if (c === "canada") return "canada";
  if (c.includes("united kingdom") || c === "uk") return "uk";
  return "au-nz";
}

const FAQS: FaqItem[] = [
  {
    question: "Why only sixteen cities?",
    answer:
      "During the SEO recovery freeze only curated Choghadiya city URLs with Search Console demand stay indexable. Other city pages remain online as noindex until the freeze lifts.",
  },
  {
    question: "What is the first Amrit slot?",
    answer:
      "Amrit is the auspicious Choghadiya name. The index shows the first daytime Amrit for today’s local date when prebuilt engine data is present. On Monday that watch opens at sunrise; on other weekdays it falls later in the day sequence. If the day half has no Amrit in the file, the row uses the first Amrit of the night half.",
  },
  {
    question: "Do these links use local time zones?",
    answer:
      "Yes. Each city page locks an IANA time zone and coordinates so sunrise, sunset, and watches match that place—not a single India-wide clock.",
  },
];

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    canonical: "/panchang/choghadiya/cities",
  });
}

type CityRow = {
  city: AlmanacCity;
  sunrise: string | null;
  amrit: string | null;
};

async function loadRow(slug: (typeof CORE_CHOGHADIYA_CITIES)[number]): Promise<CityRow | null> {
  if (!shouldIndex(`/panchang/choghadiya/${slug}`)) return null;
  const city = getAlmanacCity(slug);
  if (!city) return null;
  const date = civilDateInZone(city.timezone);
  const [panchang, periods] = await Promise.all([
    loadCityPanchang(city, date, false, { requirePrebuilt: true }),
    loadCityChoghadiya(city, date, false, { requirePrebuilt: true }),
  ]);
  const dayAmrit = (periods ?? []).find(
    (period) => period.session === "day" && period.name.toLowerCase() === "amrit",
  );
  const amritPeriod = dayAmrit ?? (periods ?? []).find((period) => period.name.toLowerCase() === "amrit");
  const dayStart = (periods ?? []).find((period) => period.session === "day")?.start;
  return {
    city,
    sunrise: panchang?.sunrise
      ? formatCivilClock(panchang.sunrise)
      : dayStart
        ? formatCivilClock(dayStart)
        : null,
    amrit: amritPeriod ? formatTimeWindow(amritPeriod.start, amritPeriod.end) : null,
  };
}

export default async function ChoghadiyaCitiesPage() {
  const rows = (await Promise.all(CORE_CHOGHADIYA_CITIES.map((slug) => loadRow(slug)))).filter(
    (row): row is CityRow => row != null,
  );

  const byRegion = new Map<RegionId, CityRow[]>();
  for (const id of REGION_ORDER.map((r) => r.id)) byRegion.set(id, []);
  for (const row of rows) {
    byRegion.get(regionForCity(row.city))?.push(row);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd
        data={cityIndexJsonLd({
          name: TITLE,
          description: DESCRIPTION,
          path: "/panchang/choghadiya/cities",
          items: rows.map((row) => ({
            name: `${row.city.name}, ${row.city.country}`,
            url: pageUrl(`/panchang/choghadiya/${row.city.slug}`),
          })),
          faq: FAQS,
        })}
      />
      <header className="flex max-w-3xl flex-col gap-3">
        <h1 className="font-serif text-display-sm text-on-surface">{TITLE}</h1>
        <p className="text-body-md leading-relaxed text-on-surface-variant">{DESCRIPTION}</p>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          Only the sixteen indexable city pages are linked. Each row uses that city’s IANA time zone
          for “today.” Sunrise and the first Amrit watch appear when the daily almanac is loaded;
          otherwise the cell is a dash and the city is still listed. Open a city for the full day
          and night table.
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
                    <th className="px-3 py-2">Sunrise</th>
                    <th className="px-3 py-2">First Amrit</th>
                  </tr>
                </thead>
                <tbody>
                  {regionRows.map((row) => (
                    <tr key={row.city.slug} className="border-b border-outline-variant/70">
                      <td className="px-3 py-2">
                        <Link
                          href={`/panchang/choghadiya/${row.city.slug}`}
                          className="text-primary hover:text-primary-container"
                        >
                          {row.city.name}
                        </Link>
                      </td>
                      <td className="px-3 py-2 text-on-surface-variant">{row.city.country}</td>
                      <td className="px-3 py-2 font-mono text-label-sm">{row.city.timezone}</td>
                      <td className="px-3 py-2 font-mono text-label-sm">{row.sunrise ?? "—"}</td>
                      <td className="px-3 py-2 font-mono text-label-sm">{row.amrit ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      <FaqList heading="City index FAQ" items={FAQS} />
      <p className="text-body-md">
        <Link href="/panchang/choghadiya" className="text-primary hover:text-primary-container">
          Back to the Choghadiya hub
        </Link>
      </p>
    </main>
  );
}
