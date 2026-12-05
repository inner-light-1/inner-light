import { coreLink } from "@/features/content/recoveryEnrichment/coreLinks";
import {
  AUTHOR_LINE,
  SOURCE_ALMANAC_FIXTURES,
  SOURCE_DRIK,
  SOURCE_LAHIRI,
  SOURCE_SWISS_EPHEMERIS,
} from "@/features/content/recoveryEnrichment/content/shared";
import type { CoreEnrichmentContent } from "@/features/content/recoveryEnrichment/types";

export const PANCHANG_HUB_ENRICHMENT: CoreEnrichmentContent = {
  path: "/panchang",
  id: "panchang-hub",
  kicker: "How the five limbs are calculated",
  intro: `A Panchang day starts at local sunrise, and the five limbs are read from the sidereal Sun and Moon at that moment. Below, the arithmetic is worked for real Delhi sunrises from the Inner Light engine, then compared across four cities on the same date. ${AUTHOR_LINE}`,
  method: {
    steps: [
      "Find local sunrise with the Swiss Ephemeris (upper limb, standard refraction). That instant names the Vedic day (vaara).",
      "Tithi = floor((Moon − Sun) ÷ 12°) + 1. Tithis 1–15 are Shukla (waxing), 16–30 Krishna (waning).",
      "Nakshatra = floor(sidereal Moon ÷ 13°20′) + 1 (27 equal stars).",
      "Yoga = floor(((sidereal Sun + sidereal Moon) mod 360°) ÷ 13°20′) + 1.",
      "Karana = floor((Moon − Sun) ÷ 6°) + 1, a half-tithi; end times for every limb are solved by drik-panchanga.",
      "Rahu Kaal, Yamaganda and Gulika are fixed eighths of daylight by weekday; Abhijit Muhurta is centred on local solar noon.",
    ],
    sources: [SOURCE_SWISS_EPHEMERIS, SOURCE_LAHIRI, SOURCE_DRIK, SOURCE_ALMANAC_FIXTURES],
  },
  examples: [
    {
      title: "Delhi, Friday 1 January 2027 at sunrise",
      summary:
        "Sunrise is 07:13:33 IST (01:43:33 UTC). The engine’s sidereal Sun and Moon at that instant give every limb by division alone.",
      table: {
        caption: "Delhi sunrise, 1 Jan 2027 — Lahiri sidereal",
        columns: ["Limb", "Input", "Arithmetic", "Result", "Ends (IST)"],
        rows: [
          ["Tithi", "Moon − Sun = 285.1295°", "285.1295 ÷ 12 = 23.76 → 24", "Krishna Navami (24)", "13:10:32"],
          ["Nakshatra", "Moon = 181.2859°", "181.2859 ÷ 13.3333 = 13.60 → 14", "Chitra, pada 3", "17:29:48"],
          ["Yoga", "Sun + Moon = 437.4423° → 77.4423°", "77.4423 ÷ 13.3333 = 5.81 → 6", "Atiganda (6)", "11:43:50"],
          ["Karana", "Moon − Sun = 285.1295°", "285.1295 ÷ 6 = 47.52 → 48", "Garaja (48)", "13:10:32"],
          ["Vaara", "Sunrise 07:13:33", "Weekday at sunrise", "Friday (Shukravara)", "Next sunrise"],
        ],
        note: "Sidereal Sun 256.1564° (Sagittarius 16°09′), sidereal Moon 181.2859° (Libra 1°17′). End times are from the Delhi fixture.",
      },
    },
    {
      title: "Three Delhi sunrises, three different days",
      summary:
        "The Moon gains about 12° a day on the Sun, so the tithi advances roughly one per day, while the nakshatra jumps by about one star.",
      table: {
        caption: "Delhi (Asia/Kolkata) at sunrise — engine values",
        columns: ["Date", "Sunrise", "Moon − Sun", "Tithi", "Sidereal Moon", "Nakshatra", "Yoga"],
        rows: [
          ["Sat 5 Dec 2026", "06:58:57", "315.4729°", "27 Krishna Dwadashi", "184.1478° (Libra 4°09′)", "Chitra 4", "Saubhagya"],
          ["Mon 21 Dec 2026", "07:09:14", "138.0782°", "12 Shukla Dwadashi", "23.0280° (Aries 23°02′)", "Bharani 3", "Siddha"],
          ["Fri 1 Jan 2027", "07:13:33", "285.1295°", "24 Krishna Navami", "181.2859° (Libra 1°17′)", "Chitra 3", "Atiganda"],
        ],
      },
    },
    {
      title: "Why the tithi differs by city on the same date",
      summary:
        "Navami ends at 13:10:32 IST on 1 January 2027, which is 07:40:32 UTC. Each city takes the tithi running at its own sunrise.",
      table: {
        caption: "1 Jan 2027 — local sunrise in UTC vs Navami end (07:40:32 UTC)",
        columns: ["City", "Local sunrise", "Sunrise in UTC", "Before Navami ends?", "Tithi for the day"],
        rows: [
          ["Delhi", "07:13:33 IST", "01:43:33", "Yes", "Navami"],
          ["Sharjah", "07:03:43 GST", "03:03:43", "Yes", "Navami"],
          ["Hamilton", "07:51:22 EST", "12:51:22", "No", "Dashami"],
          ["Los Angeles", "06:58:18 PST", "14:58:18", "No", "Dashami"],
        ],
      },
    },
  ],
  results: {
    heading: "Results: one date, four Panchangs",
    caption: "Friday 1 Jan 2027 — engine fixtures, local time",
    columns: ["City", "Sunrise", "Sunset", "Tithi", "Nakshatra", "Yoga", "Karana", "Rahu Kaal", "Abhijit"],
    rows: [
      ["Delhi", "07:13:33", "17:35:26", "Navami", "Chitra", "Atiganda", "Garaja", "11:06:46–12:24:30", "12:03:47–12:45:14"],
      ["Sharjah", "07:03:43", "17:39:43", "Navami", "Chitra", "Atiganda", "Garaja", "11:02:13–12:21:43", "12:00:31–12:42:56"],
      ["Hamilton", "07:51:22", "16:54:51", "Dashami", "Swati", "Sukarman", "Vanija", "11:15:10–12:23:06", "12:05:00–12:41:14"],
      ["Los Angeles", "06:58:18", "16:54:56", "Dashami", "Swati", "Sukarman", "Vanija", "10:42:02–11:56:37", "11:36:44–12:16:31"],
    ],
  },
  mistakes: [
    {
      mistake: "Reading the tithi at midnight",
      fix: "The tithi running at local sunrise names the day. On 1 Jan 2027 Delhi and Sharjah have Navami, while Hamilton and Los Angeles, rising after 07:40:32 UTC, have Dashami.",
    },
    {
      mistake: "Using the tropical Moon for the nakshatra",
      fix: "Nakshatras are sidereal. At 12:00 UTC on 1 Jan 2027 the tropical Moon (210.9055°) would read Vishakha; the sidereal Moon (186.6683°) is Swati.",
    },
    {
      mistake: "Copying an Indian Panchang abroad",
      fix: "Sunrise, Rahu Kaal and sometimes the tithi change by city. Use the Panchang for the city you are in.",
    },
    {
      mistake: "Treating Rahu Kaal as a fixed clock slot",
      fix: "It is an eighth of real daylight. Friday’s Rahu Kaal in Delhi on 1 Jan 2027 is 11:06:46–12:24:30, not 10:30–12:00.",
    },
    {
      mistake: "Ignoring end times",
      fix: "A limb can change mid-morning. Atiganda yoga ends at 11:43:50 and Navami at 13:10:32 in Delhi on 1 Jan 2027; check the end time before timing a ritual.",
    },
  ],
  faqHeading: "Panchang calculation questions",
  faqs: [
    {
      question: "What are the five limbs of the Panchang?",
      answer:
        "Tithi (lunar day), vaara (weekday from sunrise), nakshatra (the Moon’s star), yoga (from the Sun + Moon sum) and karana (half a tithi). Inner Light also shows sunrise, sunset, Rahu Kaal, Yamaganda, Gulika and Abhijit Muhurta.",
    },
    {
      question: "How is the tithi calculated?",
      answer:
        "Divide the Moon’s lead over the Sun by 12°. At Delhi sunrise on 1 January 2027 the lead is 285.1295°; 285.1295 ÷ 12 = 23.76, so the 24th tithi, Krishna Navami, which ends at 13:10:32 IST.",
    },
    {
      question: "Why does the Panchang differ between cities?",
      answer:
        "Each city uses its own sunrise. Navami ended at 07:40:32 UTC on 1 January 2027, after sunrise in Delhi and Sharjah but before sunrise in Hamilton and Los Angeles, so those two cities record Dashami.",
    },
    {
      question: "Which ayanamsha does Inner Light use?",
      answer:
        "Lahiri (Chitrapaksha), the Indian government standard. It is 24°14′03″ on 1 January 2027 and moves about 50 arcseconds a year.",
    },
    {
      question: "How precise are the sunrise times?",
      answer:
        "They are computed to the second for the city’s coordinates with the upper limb of the Sun and standard refraction. Local hills, buildings or elevation can move the sunrise you see by a minute or two.",
    },
  ],
  related: [
    coreLink("/panchang/choghadiya"),
    coreLink("/panchang/rahu-kaal"),
    coreLink("/learn/panchang"),
  ],
  hub: coreLink("/panchang/cities"),
};
