import { coreLink } from "@/features/content/recoveryEnrichment/coreLinks";
import {
  AUTHOR_LINE,
  SOURCE_LAHIRI,
  SOURCE_SWISS_EPHEMERIS,
} from "@/features/content/recoveryEnrichment/content/shared";
import type { CoreEnrichmentContent } from "@/features/content/recoveryEnrichment/types";

export const SIDEREAL_VS_TROPICAL_ENRICHMENT: CoreEnrichmentContent = {
  path: "/learn/sidereal-vs-tropical",
  id: "sidereal-vs-tropical",
  kicker: "Engine numbers",
  intro: `The two zodiacs use the same twelve 30° signs but start counting from different points. Tropical starts at the March equinox; sidereal (Lahiri) starts from a star-fixed point. The gap between them is the ayanamsha, and every number below comes from the Swiss Ephemeris as used by the Inner Light engine. ${AUTHOR_LINE}`,
  method: {
    heading: "How Inner Light converts between the zodiacs",
    steps: [
      "Compute the geocentric tropical longitude of the body with the Swiss Ephemeris.",
      "Compute the Lahiri ayanamsha for the same instant (it grows by about 50.3″ a year).",
      "Sidereal longitude = tropical longitude − ayanamsha, wrapped to 0–360°.",
      "Sign = floor(longitude ÷ 30°) + 1 in each zodiac; the sign can change only if the tropical degree is less than the ayanamsha (about 24°) into its sign.",
    ],
    sources: [SOURCE_SWISS_EPHEMERIS, SOURCE_LAHIRI],
  },
  examples: [
    {
      title: "The ayanamsha drifts every year",
      summary:
        "Between 1 January 2000 and 1 January 2027 the Lahiri ayanamsha grew by 0.3772°, or about 50.3 arcseconds per year — the rate of the precession of the equinoxes.",
      table: {
        caption: "Lahiri ayanamsha — Swiss Ephemeris SIDM_LAHIRI",
        columns: ["Instant (UTC)", "Ayanamsha (DMS)", "Ayanamsha (decimal)"],
        rows: [
          ["1 Jan 2000 12:00", "23°51′25″", "23.8571°"],
          ["5 Dec 2026 00:00", "24°13′59″", "24.2332°"],
          ["1 Jan 2027 00:00", "24°14′03″", "24.2343°"],
        ],
      },
    },
    {
      title: "Same Sun, two zodiacs",
      summary:
        "Subtract the ayanamsha from the tropical Sun and read the sign again. A Sun 22° into tropical Virgo falls back into sidereal Leo; a Sun 26° into tropical Virgo stays in Virgo.",
      table: {
        caption: "Sun longitude — tropical vs sidereal (Lahiri)",
        columns: ["Instant (UTC)", "Tropical", "Tropical sign", "Sidereal", "Sidereal sign", "Difference"],
        rows: [
          ["15 Sep 2026 12:00", "172.6733°", "Virgo 22°40′23″", "148.4407°", "Leo 28°26′26″", "24.2326°"],
          ["20 Sep 1995 06:30", "176.8327°", "Virgo 26°49′57″", "153.0331°", "Virgo 3°01′59″", "23.7996°"],
          ["1 Jan 2027 12:00", "280.8300°", "Capricorn 10°49′47″", "256.5928°", "Sagittarius 16°35′33″", "24.2372°"],
        ],
        note: "The difference includes nutation for the instant, so it can differ from the tabulated ayanamsha by a few arcseconds.",
      },
    },
    {
      title: "Sign ingress dates move by about 24 days",
      summary:
        "Because the sidereal zodiac starts about 24° later, the Sun reaches each sidereal sign roughly 24–25 days after the tropical one. This is why Makar Sankranti falls in mid-January.",
      table: {
        caption: "Sun ingress instants — Swiss Ephemeris, shown to the minute",
        columns: ["Sun enters", "Tropical (UTC)", "Sidereal Lahiri (UTC)", "Gap"],
        rows: [
          ["Virgo / Kanya", "23 Aug 2026 02:18", "17 Sep 2026 02:22", "25 days"],
          ["Capricorn / Makara", "21 Dec 2026 20:50", "14 Jan 2027 15:40", "23.8 days"],
          ["Aries / Mesha", "20 Mar 2027 20:24", "14 Apr 2027 09:58", "24.6 days"],
        ],
      },
    },
  ],
  results: {
    heading: "Results: which sign each system gives",
    caption: "Same instant, both zodiacs",
    columns: ["Body and instant (UTC)", "Tropical sign", "Sidereal sign", "Sign changes?"],
    rows: [
      ["Sun, 15 Sep 2026 12:00", "Virgo", "Leo", "Yes"],
      ["Sun, 20 Sep 1995 06:30", "Virgo", "Virgo", "No"],
      ["Sun, 1 Jan 2027 12:00", "Capricorn", "Sagittarius", "Yes"],
      ["Moon, 1 Jan 2027 12:00", "Scorpio 0°54′", "Libra 6°40′ (Swati pada 1)", "Yes"],
    ],
  },
  mistakes: [
    {
      mistake: "Calling one zodiac wrong",
      fix: "They measure from different zero points. Use the one your method expects: tropical for Western horoscopes, sidereal for Kundli, Panchang and nakshatras.",
    },
    {
      mistake: "Feeding tropical degrees into a nakshatra lookup",
      fix: "Subtract the ayanamsha first. The Moon at 210.9055° tropical (1 Jan 2027 12:00 UTC) would read as Vishakha; its sidereal 186.6683° is Swati.",
    },
    {
      mistake: "Using a fixed 23° or 24° offset for every year",
      fix: "The ayanamsha grows about 50.3″ a year: 23.80° for the 1995 example above, 24.23° in 2026.",
    },
    {
      mistake: "Assuming everyone moves back one sign",
      fix: "Only positions less than about 24° into a tropical sign change sign. Virgo 26°50′ (20 Sep 1995) is still Virgo sidereally.",
    },
    {
      mistake: "Treating zodiac and house system as the same choice",
      fix: "They are separate. Inner Light’s Vedic chart counts whole-sign houses from the sidereal Lagna; the zodiac only decides where the signs start.",
    },
  ],
  faqHeading: "Sidereal vs tropical questions",
  faqs: [
    {
      question: "How many degrees apart are the two zodiacs today?",
      answer:
        "On 5 December 2026 the Lahiri ayanamsha is 24°13′59″ (24.2332°), so a tropical longitude minus 24.23° gives the sidereal longitude.",
    },
    {
      question: "Does the difference change over time?",
      answer:
        "Yes, by about 50.3 arcseconds a year. It was 23°51′25″ on 1 January 2000 and 24°14′03″ on 1 January 2027.",
    },
    {
      question: "Will my Sun sign change in the sidereal zodiac?",
      answer:
        "Only if your tropical Sun is less than about 24° into its sign. A Sun at Virgo 22°40′ (15 September 2026) becomes Leo 28°26′, while Virgo 26°50′ (20 September 1995) stays Virgo at 3°02′.",
    },
    {
      question: "Which zodiac does Inner Light use?",
      answer:
        "Western horoscopes, the Sun sign calculator and the Western natal chart are tropical. The Vedic birth chart, the Panchang and the nakshatra tools are sidereal with the Lahiri ayanamsha.",
    },
    {
      question: "Why is Makar Sankranti on 14 January and not 21 December?",
      answer:
        "Makar Sankranti marks the Sun entering sidereal Capricorn (Makara). In this cycle that happens on 14 January 2027 at 15:40 UTC, while the Sun entered tropical Capricorn on 21 December 2026 at 20:50 UTC.",
    },
  ],
  related: [
    coreLink("/tools/degrees-to-nakshatra"),
    coreLink("/astrology/sun-sign-calculator"),
    coreLink("/astrology/birth-chart"),
  ],
  hub: coreLink("/learn"),
};
