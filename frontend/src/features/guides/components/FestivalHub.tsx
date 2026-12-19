// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";
import { PageAd } from "@/shared/components/PageAd";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { MarkIcon } from "@/features/discovery/Discovery";
import { festivalHubCards } from "@/features/guides/content/festivals2026";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { itemListJsonLd, jsonLdDocument, pageUrl } from "@/lib/seo/jsonld";
import { todayInKolkata } from "@/features/sky/lib/today";

const TIMING_ARTICLES = [
  {
    slug: "navratri-2026-blog",
    title: "Navratri 2026: Ghatasthapana time by city",
    href: "/blog/navratri-2026-dates-ghatasthapana-by-city",
    shortDescription:
      "Sharad Navratri dates, Ghatasthapana windows, Sandhi Puja and Dussehra for ten cities.",
    dateLabel: "11–20 Oct 2026",
    sortDate: "2026-10-11",
  },
  {
    slug: "diwali-2026-blog",
    title: "Diwali 2026: Lakshmi Puja time by city",
    href: "/blog/diwali-2026-lakshmi-puja-time-by-city",
    shortDescription:
      "Diwali on 8 November with Lakshmi Puja and Dhanteras windows for ten cities.",
    dateLabel: "8 Nov 2026",
    sortDate: "2026-11-08",
  },
  {
    slug: "basant-panchami-2027-blog",
    title: "Basant Panchami 2027: Saraswati Puja muhurat by city",
    href: "/blog/basant-panchami-2027-saraswati-puja-muhurat-by-city",
    shortDescription:
      "Panchami at sunrise and Saraswati Puja windows for US, UK, Canada, UAE, Australia and India.",
    dateLabel: "11 Feb 2027",
    sortDate: "2027-02-11",
  },
  {
    slug: "chaitra-navratri-2027-blog",
    title: "Chaitra Navratri 2027: Ghatasthapana time by city",
    href: "/blog/chaitra-navratri-2027-ghatasthapana-by-city",
    shortDescription:
      "Chaitra Navratri dates, Ghatasthapana windows and Dussehra by the afternoon Dashami rule.",
    dateLabel: "7–15 Apr 2027",
    sortDate: "2027-04-07",
  },
  {
    slug: "akshaya-tritiya-2027-blog",
    title: "Akshaya Tritiya 2027: puja and gold-buying muhurat",
    href: "/blog/akshaya-tritiya-2027-muhurat-by-city",
    shortDescription:
      "Tritiya windows for puja and gold buying in US, UK, Canada, UAE, Australia and India.",
    dateLabel: "8–9 May 2027",
    sortDate: "2027-05-08",
  },
] as const;

export function FestivalHub() {
  const guideCards = festivalHubCards();
  const cards = [...TIMING_ARTICLES, ...guideCards];
  const today = todayInKolkata();
  const nextSlug = cards.find((card) => card.sortDate >= today)?.slug ?? cards[0]?.slug;

  const jsonLd = jsonLdDocument([
    itemListJsonLd({
      name: "Festival guides",
      description:
        "Confirmed tithi-based festival dates, and moon-sighting angles at sunset for Eid — not a single declared Eid date.",
      url: pageUrl("/festivals"),
      items: cards.map((card) => ({
        name: card.title,
        url: pageUrl(card.href),
      })),
    }),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={jsonLd} />
      <header className="max-w-3xl">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">Guides</p>
        <h1 className="mt-1 font-serif text-display-lg text-on-surface">Festival guides</h1>
        <p className="mt-4 text-body-md text-on-surface-variant">
          2026 festival guides stay on this hub. The next 2027 windows — Basant Panchami, Chaitra
          Navratri and Akshaya Tritiya — are listed with city muhurat from the same Panchang engine.
          Eid al-Fitr shows the Moon&apos;s position at sunset on the evenings committees typically
          watch; official Eid dates are announced locally and can vary by country.
        </p>
      </header>
      <PageAd slot="upper" />
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {cards.map((card) => {
          const isNext = card.slug === nextSlug;
          return (
            <li key={card.slug}>
              <Link
                href={card.href}
                className={
                  isNext
                    ? "relative flex h-full flex-col gap-3 border-2 border-primary bg-surface-container-lowest p-5 shadow-sm hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    : "flex h-full flex-col gap-3 border border-outline-variant bg-surface-container-lowest p-5 hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                }
              >
                {isNext ? (
                  <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-sm bg-primary px-2 py-0.5 font-mono text-label-sm uppercase tracking-wider text-on-primary">
                    Next
                  </span>
                ) : null}
                <div className="flex items-center gap-2">
                  <MarkIcon name="calendar" size="sm" />
                  {"dateTime" in card && card.dateTime ? (
                    <time
                      dateTime={card.dateTime}
                      className="font-mono text-label-sm uppercase tracking-wider text-primary"
                    >
                      {card.dateLabel}
                    </time>
                  ) : (
                    <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
                      {card.dateLabel}
                    </p>
                  )}
                </div>
                <h2 className="font-serif text-title-lg text-on-surface">{card.title}</h2>
                <p className="text-body-md text-on-surface-variant">{card.shortDescription}</p>
                <span className="mt-auto text-label-sm text-primary">Open guide →</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <PageAd slot="middle" />
      <PageAd slot="lower" />
      <RelatedLinks
        links={[
          { href: "/panchang", label: "Today’s Panchang" },
          { href: "/learn/panchang", label: "What is Panchang?" },
          { href: "/panchang/choghadiya", label: "Choghadiya" },
        ]}
      />
    </main>
  );
}
