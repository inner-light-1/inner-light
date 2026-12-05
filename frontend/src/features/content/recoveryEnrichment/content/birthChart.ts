import { coreLink } from "@/features/content/recoveryEnrichment/coreLinks";
import {
  AUTHOR_LINE,
  SOURCE_IANA,
  SOURCE_LAHIRI,
  SOURCE_SWISS_EPHEMERIS,
} from "@/features/content/recoveryEnrichment/content/shared";
import type { CoreEnrichmentContent } from "@/features/content/recoveryEnrichment/types";

export const BIRTH_CHART_ENRICHMENT: CoreEnrichmentContent = {
  path: "/astrology/birth-chart",
  id: "birth-chart",
  kicker: "A chart worked end to end",
  intro: `To show what the calculator does with your details, here is one sample birth — 1 January 2000, 12:00 IST, New Delhi (28.6139° N, 77.2090° E) — computed with the same Swiss Ephemeris settings as the engine. It is an illustration, not anyone’s private chart. ${AUTHOR_LINE}`,
  method: {
    steps: [
      "Convert the local birth time to UTC with the birthplace’s IANA time zone (12:00 IST = 06:30 UTC).",
      "Compute tropical longitudes with the Swiss Ephemeris and subtract the Lahiri ayanamsha (23°51′ in 2000) for sidereal positions. Rahu is the mean node; Ketu is Rahu + 180°.",
      "Compute the ascendant (Lagna) for the birth latitude and longitude, then count whole-sign houses from the Lagna sign.",
      "Assign each body its nakshatra (13°20′) and pada (3°20′).",
      "Start Vimshottari from the Moon’s nakshatra lord; the balance is the unrun fraction of that lord’s years.",
    ],
    sources: [SOURCE_SWISS_EPHEMERIS, SOURCE_LAHIRI, SOURCE_IANA],
  },
  examples: [
    {
      title: "Sample D1 chart: 1 January 2000, 12:00 IST, New Delhi",
      summary:
        "Pisces rises, so Pisces is house 1, Aries house 2, and so on. The Moon in Libra sits in the 8th house; the Sun and Mercury in Sagittarius in the 10th.",
      table: {
        caption: "Sidereal (Lahiri) positions, whole-sign houses from Lagna",
        columns: ["Body", "Sidereal °", "Sign", "Nakshatra (pada)", "House"],
        rows: [
          ["Lagna", "343.1891", "Pisces 13°11′", "Uttara Bhadrapada (3)", "1"],
          ["Sun", "256.2821", "Sagittarius 16°16′", "Purva Ashadha (1)", "10"],
          ["Moon", "196.7117", "Libra 16°42′", "Swati (4)", "8"],
          ["Mars", "303.9323", "Aquarius 3°55′", "Dhanishta (4)", "12"],
          ["Mercury", "247.6796", "Sagittarius 7°40′", "Mula (3)", "10"],
          ["Jupiter", "1.3906", "Aries 1°23′", "Ashwini (1)", "2"],
          ["Venus", "217.4355", "Scorpio 7°26′", "Anuradha (2)", "9"],
          ["Saturn", "16.5470", "Aries 16°32′", "Bharani (1)", "2"],
          ["Rahu (mean)", "101.1996", "Cancer 11°11′", "Pushya (3)", "5"],
          ["Ketu", "281.1996", "Capricorn 11°11′", "Shravana (1)", "11"],
        ],
      },
    },
    {
      title: "Vimshottari balance at birth",
      summary:
        "The Moon is in Swati, ruled by Rahu (18 years). It has run 75.34% of Swati, so 24.66% of Rahu’s 18 years remains at birth.",
      table: {
        caption: "Dasha balance from the sample Moon",
        columns: ["Step", "Value", "Working"],
        rows: [
          ["Sidereal Moon", "196.7117°", "Swiss Ephemeris, Lahiri"],
          ["Swati starts at", "186.6667°", "14 × 13.3333°"],
          ["Distance into Swati", "10.0450°", "196.7117 − 186.6667"],
          ["Fraction traversed", "0.7534", "10.0450 ÷ 13.3333"],
          ["Rahu mahadasha length", "18 years", "Vimshottari table"],
          ["Balance at birth", "4.439 years", "(1 − 0.7534) × 18 ≈ 4 y 5 m"],
          ["Next mahadashas", "Jupiter ~2004–2020, Saturn ~2020–2039", "16 and 19 years, 365.25-day years"],
        ],
      },
    },
    {
      title: "The same birth in the tropical zodiac",
      summary:
        "Subtracting 23.85° moves most positions back one sign. Jupiter, 25° into tropical Aries, stays in Aries.",
      table: {
        caption: "Tropical vs sidereal, 1 Jan 2000 06:30 UTC",
        columns: ["Body", "Tropical", "Sidereal (Lahiri)", "Sign changes?"],
        rows: [
          ["Lagna", "Aries 7°02′", "Pisces 13°11′", "Yes"],
          ["Sun", "Capricorn 10°08′", "Sagittarius 16°16′", "Yes"],
          ["Moon", "Scorpio 10°33′", "Libra 16°42′", "Yes"],
          ["Venus", "Sagittarius 1°17′", "Scorpio 7°26′", "Yes"],
          ["Saturn", "Taurus 10°24′", "Aries 16°32′", "Yes"],
          ["Jupiter", "Aries 25°14′", "Aries 1°23′", "No"],
        ],
      },
    },
  ],
  results: {
    heading: "Results: what the sample chart reads as",
    caption: "Key outputs the calculator reports",
    columns: ["Output", "Result", "Where it comes from"],
    rows: [
      ["Lagna (ascendant)", "Pisces, Uttara Bhadrapada pada 3", "Ascendant at 06:30 UTC for 28.61° N, 77.21° E"],
      ["Moon sign (rashi)", "Libra", "Sidereal Moon 196.7117°"],
      ["Janma nakshatra", "Swati pada 4, lord Rahu", "196.7117 ÷ 13.3333 = 14.75 → 15"],
      ["Sidereal Sun sign", "Sagittarius", "Sidereal Sun 256.2821°"],
      ["Dasha at birth", "Rahu, 4.44 years remaining", "Moon nakshatra lord and balance"],
      ["Mahadasha in December 2026", "Saturn (about June 2020 – June 2039)", "Rahu → Jupiter → Saturn"],
    ],
  },
  mistakes: [
    {
      mistake: "Entering the time in the wrong zone or AM/PM",
      fix: "Enter local clock time at the birthplace; the place sets the zone. A 12-hour slip moves the Lagna about six signs.",
    },
    {
      mistake: "Expecting the Western rising sign",
      fix: "The sample rises at Aries 7°02′ tropical but Pisces 13°11′ sidereal. Both are correct for their zodiac.",
    },
    {
      mistake: "Rounding the birth time",
      fix: "The Lagna moves about 1° every 4 minutes on average, and the Moon about 0.5° an hour, enough to change a pada.",
    },
    {
      mistake: "Mixing mean and true Rahu",
      fix: "Inner Light uses the mean node by default. A true-node chart can differ by up to about 1.5° and occasionally change Rahu’s nakshatra.",
    },
    {
      mistake: "Counting houses from the Moon by default",
      fix: "The D1 counts whole-sign houses from the Lagna. In the sample the Moon in Libra is 8th from Pisces; a Chandra chart counted from the Moon is a separate view.",
    },
  ],
  faqHeading: "Birth chart calculation questions",
  faqs: [
    {
      question: "What do I need to calculate a Vedic birth chart?",
      answer:
        "Your date of birth, local clock time, and birthplace. The place sets latitude, longitude and the historical time zone, so the engine can convert to UTC before computing positions.",
    },
    {
      question: "Which ayanamsha, house system and node does Inner Light use?",
      answer:
        "The Lahiri ayanamsha (23°51′ in 2000, 24°14′ in 2027), whole-sign houses counted from the Lagna, and the mean lunar node for Rahu with Ketu opposite.",
    },
    {
      question: "Why is my Vedic sign different from my Western sign?",
      answer:
        "The sidereal zodiac sits about 24° behind the tropical one. Any position less than that far into a tropical sign falls into the previous sign, as the sample’s Sun (Capricorn 10° tropical, Sagittarius 16° sidereal) shows.",
    },
    {
      question: "How is the starting dasha found?",
      answer:
        "From the Moon’s nakshatra. In the sample the Moon is in Swati (lord Rahu) and has covered 75.34% of it, so 24.66% of Rahu’s 18 years — about 4.44 years — remains at birth.",
    },
    {
      question: "What if I do not know my exact birth time?",
      answer:
        "Planet signs are usually reliable for a known date, but the Lagna and houses can be wrong by several signs and the Moon’s pada can change. Use the most precise time you have, ideally from a birth record.",
    },
  ],
  related: [
    coreLink("/tools/vimshottari-dasha"),
    coreLink("/astrology/moon-sign-calculator"),
    coreLink("/learn/how-to-read-a-vedic-chart"),
  ],
  hub: coreLink("/learn"),
};
