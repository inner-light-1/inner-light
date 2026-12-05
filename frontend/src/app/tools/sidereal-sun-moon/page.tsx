// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { CalculatorHero, ReservedExplainer } from "@/features/content/components/CalculatorLanding";
import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { SiderealSunMoonView } from "@/features/tools/siderealSunMoon/SiderealSunMoonView";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import {
  breadcrumbListJsonLd,
  faqPageJsonLd,
  jsonLdDocument,
  pageUrl,
  webApplicationJsonLd,
  type FaqItem,
} from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { PageAd } from "@/shared/components/PageAd";
import { site } from "@/shared/config/site";

const TITLE = "Sidereal Sun and Moon on a Given Date";
const DESCRIPTION =
  "Lahiri sidereal Sun and Moon for any date and time: sign, degrees, nakshatra, and pada from the Swiss Ephemeris.";

const EXPLAINER = `Ask for the sidereal Sun and Moon on a given date when you need both luminaries in the Lahiri frame without casting a full Kundli. Enter the civil date, time, and timezone. The engine returns tropical longitudes, subtracts Lahiri ayanamsha, and labels each body with its sidereal sign, degree in sign, nakshatra, and pada.

Author Aanukul Mishra. Numbers come from Inner Light’s positions API (Swiss Ephemeris). This page does not invent tropical “sun sign season” readings; it shows the arithmetic of the sidereal luminaries.`;

const FAQS: FaqItem[] = [
  {
    question: "Why show both tropical and sidereal?",
    answer:
      "The table emphasises sidereal sign, degree, nakshatra, and pada. The ayanamsha printed under the table is what connects the tropical ephemeris to that sidereal frame: sidereal ≈ tropical − Lahiri.",
  },
  {
    question: "Worked example for 12 April 1990, 10:30 Asia/Kolkata?",
    answer:
      "At 05:00 UTC the engine’s Lahiri Sun is about 358.31° (Meena / Pisces) and the Moon about 201.04° (Tula / Libra, Vishakha pada 1). Ayanamsha ≈ 23.72°.",
  },
  {
    question: "How is this different from Planetary Positions?",
    answer:
      "Planetary Positions lists all nine grahas. This page focuses on Sun and Moon only — the pair most people ask for when they say “sidereal sun and moon on this date.”",
  },
];

const SECTIONS = [
  {
    heading: "Reading the luminaries together",
    paragraphs: [
      "The Sun’s sidereal sign is the Vedic solar month. The Moon’s nakshatra is the star used for Vimshottari dasha at birth and for many panchang limbs. Seeing both for one clock time makes frame mistakes obvious: if someone quotes a tropical Sun in Scorpio while your Lahiri Sun is still in Libra, you are looking at the ayanamsha gap.",
      "For 27 November 2026 at 12:00 UTC the engine’s Lahiri Sun is about 221.01° (Vrischika) and the Moon about 81.46° (Mithuna / Gemini side of Punarvasu). Re-run today’s date on this page to match live ephemeris drift of arc-seconds.",
    ],
  },
];

const RELATED = [
  { href: "/tools/planetary-positions", label: "All planetary positions" },
  { href: "/tools/moon-nakshatra", label: "Moon nakshatra by date" },
  { href: "/tools/degrees-to-nakshatra", label: "Degrees to Nakshatra" },
  { href: "/astrology/sun-sign-calculator", label: "Sun sign calculator" },
  { href: "/learn/sidereal-vs-tropical", label: "Sidereal vs tropical" },
  { href: "/blog/vedic-scorpio-season-2026-dates", label: "Vedic Scorpio season 2026" },
];

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: TITLE },
    description: DESCRIPTION,
    canonical: "/tools/sidereal-sun-moon",
  });
}

export default function SiderealSunMoonPage() {
  const jsonLd = jsonLdDocument([
    webApplicationJsonLd({
      name: `${site.name} Sidereal Sun and Moon`,
      url: pageUrl("/tools/sidereal-sun-moon"),
      description: DESCRIPTION,
    }),
    faqPageJsonLd(FAQS),
    breadcrumbListJsonLd([
      { name: "Home", path: "/" },
      { name: "Sidereal Sun and Moon", path: "/tools/sidereal-sun-moon" },
    ]),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={jsonLd} />
      <CalculatorHero kicker="Vedic tools" title="Sidereal Sun and Moon" />
      <ReservedExplainer heading="Luminaries in the Lahiri frame" body={EXPLAINER} />
      <SiderealSunMoonView>
        <PageAd slot="upper" id="calculator-after-result" />
        <EditorialSections sections={SECTIONS} />
        <FaqList items={FAQS} />
        <PageAd slot="lower" />
        <RelatedLinks links={RELATED} exclude="/tools/sidereal-sun-moon" />
      </SiderealSunMoonView>
    </main>
  );
}
