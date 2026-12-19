// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { CalculatorHero, ReservedExplainer } from "@/features/content/components/CalculatorLanding";
import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { MoonNakshatraView } from "@/features/tools/moonNakshatra/MoonNakshatraView";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import {
  breadcrumbListJsonLd,
  faqPageJsonLd,
  jsonLdDocument,
  pageUrl,
  webApplicationJsonLd,
} from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { PageAd } from "@/shared/components/PageAd";
import { site } from "@/shared/config/site";
import type { FaqItem } from "@/lib/seo/jsonld";

const TITLE = "Moon Nakshatra by Date · Inner Light";
const DESCRIPTION =
  "Find the Moon’s sidereal nakshatra and pada for any date, time, and timezone. Lahiri ayanamsha, Swiss Ephemeris, with a worked birth-time example.";

const EXPLAINER = `The Moon’s nakshatra is the lunar mansion that holds the Moon’s sidereal longitude at a chosen moment. Enter a civil date, clock time, and timezone. Inner Light converts that local clock to UTC using a city in the selected zone, reads the Moon from the Swiss Ephemeris, subtracts the Lahiri ayanamsha, then divides the sidereal ecliptic into 27 equal spans of 13°20′ and four padas of 3°20′.

This page answers “what is the Moon nakshatra on this date?” It is not a birth-chart substitute when you need houses; use the Vedic Birth Chart for Lagna. For converting a known degree by hand, use Degrees to Nakshatra.`;

const FAQS: FaqItem[] = [
  {
    question: "Do I need a birth place for Moon nakshatra by date?",
    answer:
      "You need a timezone so the civil clock converts to the correct UTC instant. Geocentric Moon longitude does not depend on latitude; the place on this page is only the clock anchor for that zone.",
  },
  {
    question: "Is this the same as the panchang nakshatra?",
    answer:
      "Same equal 27-way division and Lahiri frame. The panchang lists the nakshatra in force at local sunrise. This tool uses the exact time you enter.",
  },
  {
    question: "Worked example: 12 April 1990, 10:30 Asia/Kolkata?",
    answer:
      "That local clock is 05:00 UTC. The engine’s Lahiri Moon is about 201.04°, which is Vishakha pada 1 (nakshatra 16), with Vimshottari lord Jupiter. Re-run the same inputs above to confirm live.",
  },
];

const SECTIONS = [
  {
    heading: "How the Moon nakshatra is found",
    paragraphs: [
      "Sidereal Moon longitude ÷ (360/27), floor, plus one, gives the nakshatra number. The remainder inside that span ÷ (360/108), floor, plus one, gives the pada. The Vimshottari lord is the fixed ruler of that nakshatra.",
      "On 12 April 1990 at 10:30 India time the engine reports Moon tropical ≈ 224.77° and Lahiri ayanamsha ≈ 23.72°, so sidereal ≈ 201.04°. 201.04 / 13.3333 ≈ 15.078 → nakshatra 16, Vishakha; offset ≈ 1.04° → pada 1.",
    ],
  },
];

const RELATED = [
  { href: "/tools/degrees-to-nakshatra", label: "Degrees to Nakshatra" },
  { href: "/tools/sidereal-sun-moon", label: "Sidereal Sun and Moon" },
  { href: "/astrology/moon-sign-calculator", label: "Moon sign calculator" },
  { href: "/blog/moon-nakshatra-from-longitude", label: "Moon nakshatra from longitude" },
  { href: "/learn/nakshatra", label: "All 27 Nakshatras" },
  { href: "/tools/vimshottari-dasha", label: "Vimshottari dasha from birth details" },
];

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: TITLE },
    description: DESCRIPTION,
    canonical: "/tools/moon-nakshatra",
  });
}

export default function MoonNakshatraPage() {
  const jsonLd = jsonLdDocument([
    webApplicationJsonLd({
      name: `${site.name} Moon Nakshatra by Date`,
      url: pageUrl("/tools/moon-nakshatra"),
      description: DESCRIPTION,
    }),
    faqPageJsonLd(FAQS),
    breadcrumbListJsonLd([
      { name: "Home", path: "/" },
      { name: "Moon Nakshatra by Date", path: "/tools/moon-nakshatra" },
    ]),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={jsonLd} />
      <CalculatorHero kicker="Vedic tools" title="Moon Nakshatra by Date" />
      <ReservedExplainer heading="Moon nakshatra for a civil moment" body={EXPLAINER} />
      <MoonNakshatraView>
        <PageAd slot="upper" id="calculator-after-result" />
        <EditorialSections sections={SECTIONS} />
        <FaqList items={FAQS} />
        <PageAd slot="lower" />
        <RelatedLinks links={RELATED} exclude="/tools/moon-nakshatra" />
      </MoonNakshatraView>
    </main>
  );
}
