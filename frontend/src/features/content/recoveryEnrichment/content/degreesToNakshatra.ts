import { coreLink } from "@/features/content/recoveryEnrichment/coreLinks";
import {
  AUTHOR_LINE,
  SOURCE_ALMANAC_FIXTURES,
  SOURCE_LAHIRI,
  SOURCE_SWISS_EPHEMERIS,
} from "@/features/content/recoveryEnrichment/content/shared";
import type { CoreEnrichmentContent } from "@/features/content/recoveryEnrichment/types";

export const DEGREES_TO_NAKSHATRA_ENRICHMENT: CoreEnrichmentContent = {
  path: "/tools/degrees-to-nakshatra",
  id: "degrees-to-nakshatra",
  kicker: "Worked examples as engine rows",
  intro: `The three worked examples above, laid out as the converter computes them, plus two fresh Swiss Ephemeris positions and the boundary cases that trip people up. Every longitude is sidereal (Lahiri). ${AUTHOR_LINE}`,
  method: {
    heading: "How the converter computes nakshatra and pada",
    steps: [
      "Wrap the sidereal longitude to 0–360° (−0.5° becomes 359.5°).",
      "Nakshatra number = floor(longitude ÷ 13.3333°) + 1, where 13.3333° = 360° ÷ 27 = 13°20′.",
      "Offset = longitude − (nakshatra number − 1) × 13.3333°. Pada = floor(offset ÷ 3.3333°) + 1, where 3.3333° = 3°20′.",
      "Vimshottari lord = the ninefold cycle Ketu, Venus, Sun, Moon, Mars, Rahu, Jupiter, Saturn, Mercury, starting at Ashwini.",
      "Sign = floor(longitude ÷ 30°) + 1, computed separately; one sign holds 2¼ nakshatras (nine padas).",
    ],
    sources: [SOURCE_SWISS_EPHEMERIS, SOURCE_LAHIRI, SOURCE_ALMANAC_FIXTURES],
  },
  examples: [
    {
      title: "The three original examples, step by step",
      summary:
        "Same inputs as the prose examples above. Divide by 13.3333 for the nakshatra, then divide the remainder by 3.3333 for the pada.",
      table: {
        caption: "Sidereal longitude → nakshatra, pada, lord",
        columns: ["Input", "Sidereal °", "÷ 13.3333", "Nakshatra", "Offset", "Pada", "Lord", "Sign"],
        rows: [
          ["0°00′00″", "0.0000", "0.0000", "1 Ashwini", "0.0000°", "1", "Ketu", "Aries 0°00′"],
          ["Moon, Delhi sunrise 23 Nov 2026", "14.8865", "1.1165", "2 Bharani", "1.5532°", "1", "Venus", "Aries 14°53′"],
          ["Scorpio 5°00′00″", "215.0000", "16.1250", "17 Anuradha", "1.6667°", "1", "Saturn", "Scorpio 5°00′"],
        ],
      },
    },
    {
      title: "Delhi sunrise, 1 January 2027 (Swiss Ephemeris)",
      summary:
        "At Delhi sunrise (07:13:33 IST = 01:43:33 UTC) the engine puts the sidereal Moon at 181.2859° and the Sun at 256.1564°. The Panchang fixture for that morning names Chitra, which matches the arithmetic.",
      table: {
        caption: "Delhi, 1 Jan 2027 07:13:33 IST — Lahiri sidereal",
        columns: ["Body", "Sidereal °", "÷ 13.3333", "Nakshatra", "Offset", "÷ 3.3333", "Pada", "Lord"],
        rows: [
          ["Moon", "181.2859", "13.5964", "14 Chitra", "7.9526°", "2.3858", "3", "Mars"],
          ["Sun", "256.1564", "19.2117", "20 Purva Ashadha", "2.8231°", "0.8469", "1", "Venus"],
        ],
      },
    },
    {
      title: "Boundary cases",
      summary:
        "A boundary degree belongs to the nakshatra that starts there. One arcsecond below the boundary is still the previous nakshatra’s pada 4.",
      table: {
        caption: "Edge inputs",
        columns: ["Input", "Sidereal °", "Nakshatra", "Pada", "Lord", "Why"],
        rows: [
          ["13°19′59″", "13.3331", "1 Ashwini", "4", "Ketu", "0.9999 nakshatras: still the first"],
          ["13°20′00″", "13.3333", "2 Bharani", "1", "Venus", "Exactly one span: the second starts here"],
          ["359°59′59″", "359.9997", "27 Revati", "4", "Mercury", "Last arcsecond of the zodiac"],
          ["−0.5°", "359.5000", "27 Revati", "4", "Mercury", "Wrapped to 0–360 first"],
        ],
      },
    },
  ],
  results: {
    heading: "Results: the four padas of Chitra",
    caption: "Chitra spans 173°20′–186°40′ sidereal, across Virgo and Libra",
    columns: ["Pada", "From", "To", "Sign span", "Engine example (Delhi sunrise Moon)"],
    rows: [
      ["Chitra 1", "173°20′", "176°40′", "Virgo 23°20′–26°40′", "—"],
      ["Chitra 2", "176°40′", "180°00′", "Virgo 26°40′–30°00′", "—"],
      ["Chitra 3", "180°00′", "183°20′", "Libra 0°00′–3°20′", "181.2859° on 1 Jan 2027"],
      ["Chitra 4", "183°20′", "186°40′", "Libra 3°20′–6°40′", "184.1478° on 5 Dec 2026"],
    ],
  },
  mistakes: [
    {
      mistake: "Entering a tropical degree",
      fix: "Subtract the Lahiri ayanamsha (24°14′ in early 2027) first. The Moon at 210.9055° tropical on 1 Jan 2027 12:00 UTC reads as Vishakha; its sidereal 186.6683° is Swati.",
    },
    {
      mistake: "Typing minutes as decimals",
      fix: "5°30′ is 5.5°, not 5.30°. 5.30° is 5°18′. Use the sign + DMS fields if your source gives minutes.",
    },
    {
      mistake: "Forgetting the sign offset",
      fix: "Scorpio 5° is 215° absolute (7 × 30° + 5°), not 5°. Absolute 5° is Ashwini.",
    },
    {
      mistake: "Mixing the nakshatra lord with the sign lord",
      fix: "Anuradha’s Vimshottari lord is Saturn even though Scorpio’s sign lord is Mars. Dasha timing uses the nakshatra lord.",
    },
    {
      mistake: "Rounding before dividing",
      fix: "13°19′59″ is Ashwini pada 4 but 13°20′ is Bharani pada 1. Keep full precision and round only the displayed result.",
    },
  ],
  faqHeading: "More nakshatra conversion questions",
  faqs: [
    {
      question: "Which nakshatra was the Moon in at Delhi sunrise on 1 January 2027?",
      answer:
        "Chitra, pada 3. The sidereal Moon was at 181.2859° (Libra 1°17′); 181.2859 ÷ 13.3333 = 13.60, so nakshatra 14, and the 7.9526° offset ÷ 3.3333 = 2.39, so pada 3. Its lord is Mars.",
    },
    {
      question: "How many nakshatras fit in one sign?",
      answer:
        "Two and a quarter. A sign is 30° and a nakshatra 13°20′, so each sign holds nine padas of 3°20′. Chitra, for example, has two padas in Virgo and two in Libra.",
    },
    {
      question: "What happens at an exact boundary degree?",
      answer:
        "The boundary belongs to the nakshatra that starts there. 13°20′00″ is Bharani pada 1; 13°19′59″ is still Ashwini pada 4.",
    },
    {
      question: "Does the ayanamsha choice change the answer?",
      answer:
        "Yes. Another ayanamsha shifts every sidereal longitude by its difference from Lahiri, which can push a degree across a pada or nakshatra boundary. Inner Light uses Lahiri everywhere.",
    },
    {
      question: "How do I convert degrees, minutes and seconds to decimal?",
      answer:
        "Degrees + minutes ÷ 60 + seconds ÷ 3600. Sagittarius 16°09′23″ is 16.1564° into the sign, or 240° + 16.1564° = 256.1564° absolute — the Sun at Delhi sunrise on 1 January 2027.",
    },
  ],
  related: [
    coreLink("/tools/moon-nakshatra"),
    coreLink("/tools/planetary-positions"),
    coreLink("/learn/sidereal-vs-tropical"),
  ],
  hub: coreLink("/learn/nakshatras"),
};
