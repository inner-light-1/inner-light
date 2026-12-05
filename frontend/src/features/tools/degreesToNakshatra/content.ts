import type { FaqItem } from "@/lib/seo/jsonld";
import type { EditorialSection } from "@/features/content/components/EditorialSections";
import type { RelatedLink } from "@/features/content/components/RelatedLinks";

export const DEGREES_TO_NAKSHATRA_TITLE = "Degrees to Nakshatra Converter";
export const DEGREES_TO_NAKSHATRA_DESCRIPTION =
  "Convert sidereal longitude (or sign + degrees, minutes, seconds) to nakshatra, pada, and Vimshottari lord. Formula: 13°20′ per nakshatra, 3°20′ per pada.";

export const DEGREES_TO_NAKSHATRA_EXPLAINER = `Nakshatras divide the sidereal ecliptic into 27 equal parts. Inner Light uses the same equal span as the chart engine: 360° ÷ 27 = 13°20′ (13.3333°) for each nakshatra, and four padas of 3°20′ (3.3333°) inside it. Enter either absolute sidereal longitude or a rashi with degrees, minutes, and seconds. The converter returns the nakshatra name, pada 1–4, and the Vimshottari lord for that star.

Longitude must already be sidereal (Lahiri). Tropical degrees will land on the wrong star by roughly the current ayanamsha. Use this tool when you already have a sidereal degree from a Kundli or ephemeris.`;

export const DEGREES_TO_NAKSHATRA_SECTIONS: EditorialSection[] = [
  {
    heading: "The formula",
    paragraphs: [
      "Nakshatra number = floor(sidereal longitude ÷ 13.3333°) + 1, with longitude wrapped to 0–360. Pada = floor(offset into that nakshatra ÷ 3.3333°) + 1. The Vimshottari lord is the fixed planetary ruler of that nakshatra in the classical order (Ketu for Ashwini, Venus for Bharani, and so on).",
      "In symbols: span = 360/27 = 13°20′; padaSpan = 360/108 = 3°20′. Sign is independent: floor(longitude ÷ 30) + 1 with Aries as 1. One sign holds 2.25 nakshatras, so the star and the rashi are computed separately from the same longitude.",
    ],
  },
  {
    heading: "Three worked examples",
    paragraphs: [
      "Example 1 — absolute longitude 0°00′00″. floor(0 / 13.3333) + 1 = 1 → Ashwini. Offset 0°, so pada 1. Lord: Ketu. Sign: Mesha (Aries) 0°.",
      "Example 2 — Moon at 14.8865° sidereal (Delhi sunrise, 23 November 2026, from the Inner Light engine). 14.8865 / 13.3333 = 1.1165 → nakshatra 2, Bharani. Offset 14.8865 − 13.3333 = 1.5532° → pada 1. Lord: Venus (Shukra). Sign: Mesha 14°53′.",
      "Example 3 — Vrishchika (Scorpio) 5°00′00″ = 210° + 5° = 215° sidereal. 215 / 13.3333 = 16.125 → nakshatra 17, Anuradha. Offset 215 − 213.3333 = 1.6667° → pada 1. Lord: Saturn (Shani). Sign: Vrishchika 5°.",
      "The same three examples appear as step-by-step tables further down, alongside two fresh Swiss Ephemeris positions for Delhi sunrise on 1 January 2027 (Moon in Chitra pada 3, Sun in Purva Ashadha pada 1) and the boundary cases at 13°20′ and 360°.",
    ],
  },
];

export const DEGREES_TO_NAKSHATRA_FAQS: FaqItem[] = [
  {
    question: "Do I enter tropical or sidereal degrees?",
    answer:
      "Sidereal only. Nakshatras are measured on the sidereal zodiac. Tropical longitude is typically about 24° ahead of Lahiri sidereal in the mid-2020s; using it here will name the wrong star.",
  },
  {
    question: "Why 13 degrees 20 minutes?",
    answer:
      "360 degrees divided equally among 27 nakshatras is 13.3333 degrees, written 13°20′. Each pada is one quarter of that span: 3°20′. Inner Light uses this equal division in the chart and panchang engines.",
  },
  {
    question: "What is the lord shown here?",
    answer:
      "The Vimshottari dasha lord of the nakshatra — the planet whose mahadasha opens a life when the birth Moon sits in that star. It is not the rashi lord of the sign.",
  },
  {
    question: "Can I convert a planet from my Kundli?",
    answer:
      "Yes. Copy the planet’s sidereal degree (or sign + DMS) from the Vedic Birth Chart or the Planetary Positions tool, then paste it here to confirm nakshatra and pada.",
  },
];

export const DEGREES_TO_NAKSHATRA_RELATED: RelatedLink[] = [
  { href: "/tools/planetary-positions", label: "Planetary positions (Lahiri)" },
  { href: "/learn/nakshatra", label: "All 27 Nakshatras" },
  { href: "/learn/nakshatras", label: "What is a Nakshatra?" },
  { href: "/blog/moon-nakshatra-from-longitude", label: "Moon nakshatra from longitude" },
  { href: "/astrology/moon-sign-calculator", label: "Moon sign calculator" },
  { href: "/astrology/birth-chart", label: "Vedic Birth Chart (Kundli)" },
];
