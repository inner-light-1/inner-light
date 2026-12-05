// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { FaqItem } from "@/lib/seo/jsonld";
import type { EditorialSection } from "@/features/content/components/EditorialSections";
import type { RelatedLink } from "@/features/content/components/RelatedLinks";

export const PLANETARY_POSITIONS_TITLE = "Planetary Positions Calculator";
export const PLANETARY_POSITIONS_DESCRIPTION =
  "Sidereal planetary positions for any date and time: Sun through Ketu with sign, degrees, nakshatra, and pada, using Lahiri ayanamsha and the Swiss Ephemeris.";

export const PLANETARY_POSITIONS_EXPLAINER = `Enter a civil date, clock time, and IANA timezone. Inner Light converts that local moment to UTC, then reads geocentric ecliptic longitudes from the Swiss Ephemeris. Tropical longitudes are converted to sidereal with the Lahiri ayanamsha. Each planet is labelled with its sidereal sign, degree within the sign, nakshatra, and pada — the same mapping used on the Vedic Birth Chart.

Place is taken from a city that sits in your chosen timezone so the API can interpret local civil time. Planetary ecliptic longitude itself does not change with latitude; only the clock conversion does.`;

export const PLANETARY_POSITIONS_SECTIONS: EditorialSection[] = [
  {
    heading: "Lahiri sidereal frame",
    paragraphs: [
      "Western ephemerides publish tropical longitudes. Vedic charts subtract the Lahiri ayanamsha so the zero point sits near the star Spica tradition used in Indian astronomy. The table below always shows the sidereal column after that subtraction, and prints the ayanamsha in force at the requested moment.",
      "Nakshatra and pada are derived from that sidereal longitude with the equal 27-way and 108-way splits (13°20′ and 3°20′). Use the Degrees to Nakshatra converter if you want to recompute one row by hand.",
    ],
  },
];

export const PLANETARY_POSITIONS_FAQS: FaqItem[] = [
  {
    question: "Which ayanamsha does this tool use?",
    answer:
      "Lahiri (Chitrapaksha) only. That is the default across Inner Light Kundli, dasha, and panchang pages.",
  },
  {
    question: "Why do I pick a timezone instead of a city?",
    answer:
      "Geocentric planet longitudes depend on the UTC instant, not on your latitude. The timezone (backed by a city in that zone) turns your civil clock into that instant. For a full house chart you still need an exact birth place on the Kundli page.",
  },
  {
    question: "Are Rahu and Ketu true or mean nodes?",
    answer:
      "Inner Light uses the same nodal convention as the chart engine (mean nodes via Swiss Ephemeris). Ketu is always 180° from Rahu.",
  },
  {
    question: "Can I compare with a tropical ephemeris?",
    answer:
      "Yes. Add the printed Lahiri ayanamsha to each sidereal longitude to recover the tropical value for that moment, within rounding.",
  },
];

export const PLANETARY_POSITIONS_RELATED: RelatedLink[] = [
  { href: "/tools/degrees-to-nakshatra", label: "Degrees to Nakshatra" },
  { href: "/astrology/birth-chart", label: "Vedic Birth Chart (Kundli)" },
  { href: "/astrology/transit-calendar", label: "Transit calendar" },
  { href: "/learn/sidereal-vs-tropical", label: "Sidereal vs tropical" },
  { href: "/learn/lahiri-ayanamsha", label: "Lahiri ayanamsha" },
  { href: "/learn/grahas", label: "The nine Grahas" },
];
