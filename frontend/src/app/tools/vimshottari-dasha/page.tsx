// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { CalculatorHero, ReservedExplainer } from "@/features/content/components/CalculatorLanding";
import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { DashaViewFromUrl } from "@/features/dasha/components/DashaViewFromUrl";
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

/** Distinct from /astrology/dasha title — targets “by birth date and place” intent. */
const TITLE = "Vimshottari Dasha from Birth Date and Place";
const DESCRIPTION =
  "Build your Vimshottari mahadasha and antardasha timeline from birth date, time, and place. Lahiri Moon nakshatra, Swiss Ephemeris, with a worked New Delhi example.";

const EXPLAINER = `Vimshottari dasha is the 120-year sequence of planetary periods that begins from the nakshatra of the natal Moon. Enter birth date, exact local birth time, and birth place. Inner Light finds the sidereal Moon (Lahiri), names its nakshatra and pada, takes that star’s Vimshottari lord as the opening mahadasha, and scales the balance from how far the Moon has travelled through the 13°20′ span.

This landing is for people searching specifically by birth date and place. The same calculator engine powers the Vimshottari Dasha Calculator at /astrology/dasha. Author Aanukul Mishra.`;

const FAQS: FaqItem[] = [
  {
    question: "What inputs does Vimshottari dasha need?",
    answer:
      "Birth date, birth time, and birth place. The place converts your civil clock to UTC. The Moon’s sidereal longitude at that instant fixes the birth nakshatra and therefore every period date.",
  },
  {
    question: "Worked example: 12 April 1990, 10:30, New Delhi?",
    answer:
      "At 05:00 UTC the Lahiri Moon is about 201.04°, Vishakha pada 1, lord Jupiter. The opening mahadasha is therefore Jupiter, with the balance set by the ~1.04° still inside Vishakha’s 13°20′ span. Enter the same details in the form to see the full timeline from the live API.",
  },
  {
    question: "Why can two sites disagree on dates?",
    answer:
      "Different ayanamsha, different dasha-year length (365.25 vs sidereal vs 360), or a different birth time. Inner Light uses Lahiri and the same year convention as the Kundli engine. An hour of birth-time error can move period boundaries by months because the Moon covers roughly half a degree per hour.",
  },
  {
    question: "Is this the same as the /astrology/dasha page?",
    answer:
      "Same calculation path and result tables. This URL and title target the birth-date-and-place phrasing; that page remains the primary Vimshottari Dasha Calculator hub.",
  },
];

const SECTIONS = [
  {
    heading: "From Moon longitude to the first mahadasha",
    paragraphs: [
      "1. Sidereal Moon = tropical Moon − Lahiri ayanamsha. 2. Nakshatra number = floor(longitude / (360/27)) + 1. 3. The nakshatra’s Vimshottari lord opens the life. 4. Balance years = (span remaining / 13°20′) × that lord’s full years. 5. Later mahadashas follow the fixed nine-planet order for their full lengths, each split into antardashas in proportion.",
      "On the New Delhi example above, Vishakha starts at 200° sidereal. With the Moon at 201.04°, about 12.29° of the nakshatra remain, so most of Jupiter’s mahadasha is still ahead at birth. Recompute with your own place if the clock offset differs from Asia/Kolkata.",
    ],
  },
];

const RELATED = [
  { href: "/astrology/dasha", label: "Vimshottari Dasha Calculator" },
  { href: "/tools/moon-nakshatra", label: "Moon nakshatra by date" },
  { href: "/learn/vimshottari-dasha", label: "What is Vimshottari Dasha?" },
  { href: "/astrology/birth-chart", label: "Vedic Birth Chart (Kundli)" },
  { href: "/learn/nakshatra", label: "All 27 Nakshatras" },
  { href: "/tools/degrees-to-nakshatra", label: "Degrees to Nakshatra" },
];

// Static export: no searchParams. Share/query URLs are noindexed client-side.
export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: TITLE },
    description: DESCRIPTION,
    canonical: "/tools/vimshottari-dasha",
  });
}

export default function VimshottariDashaByBirthPage() {
  const jsonLd = jsonLdDocument([
    webApplicationJsonLd({
      name: `${site.name} Vimshottari Dasha from Birth Date and Place`,
      url: pageUrl("/tools/vimshottari-dasha"),
      description: DESCRIPTION,
    }),
    faqPageJsonLd(FAQS),
    breadcrumbListJsonLd([
      { name: "Home", path: "/" },
      { name: "Vimshottari Dasha from Birth Date and Place", path: "/tools/vimshottari-dasha" },
    ]),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={jsonLd} />
      <CalculatorHero kicker="Vedic tools" title="Vimshottari Dasha from Birth Date and Place" />
      <ReservedExplainer heading="Periods from the natal Moon" body={EXPLAINER} />
      <EditorialSections sections={SECTIONS} />
      <DashaViewFromUrl />
      <PageAd slot="upper" />
      <FaqList items={FAQS} />
      <PageAd slot="lower" />
      <RelatedLinks links={RELATED} exclude="/tools/vimshottari-dasha" />
    </main>
  );
}
