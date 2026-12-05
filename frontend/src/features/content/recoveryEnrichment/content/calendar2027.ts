import { coreLink } from "@/features/content/recoveryEnrichment/coreLinks";
import {
  AUTHOR_LINE,
  SOURCE_IANA,
  SOURCE_LAHIRI,
  SOURCE_SKY_EVENTS,
} from "@/features/content/recoveryEnrichment/content/shared";
import type { CoreEnrichmentContent } from "@/features/content/recoveryEnrichment/types";

export const CALENDAR_2027_ENRICHMENT: CoreEnrichmentContent = {
  path: "/astrology/2027-calendar",
  id: "calendar-2027",
  kicker: "Worked from the ephemeris",
  intro: `The calendar above lists each 2027 event once, in UTC with local columns. This section shows how a station and a lunation instant are found, works three examples through to local time, and counts the year. ${AUTHOR_LINE}`,
  method: {
    heading: "How the 2027 station and lunation times are found",
    steps: [
      "Sample each planet’s geocentric apparent tropical longitude with the Swiss Ephemeris (Moshier).",
      "A station is the instant the planet’s longitude speed changes sign; bisect between samples until the instant is known to the minute (UTC).",
      "New Moon, First Quarter, Full Moon and Last Quarter are the instants when the Moon − Sun elongation equals 0°, 90°, 180° and 270°.",
      "Record the sign and degree at each instant (tropical), then convert UTC to local columns with IANA zones, daylight saving included.",
    ],
    sources: [SOURCE_SKY_EVENTS, SOURCE_IANA, SOURCE_LAHIRI],
  },
  examples: [
    {
      title: "Mercury retrograde 2027: three cycles",
      summary:
        "Each cycle runs from the retrograde station to the direct station. The arc is how far Mercury moves backwards in tropical longitude.",
      table: {
        caption: "Mercury stations 2027 (UTC, tropical)",
        columns: ["Cycle", "Stations retrograde", "At", "Stations direct", "At", "Duration", "Arc"],
        rows: [
          ["1", "9 Feb 17:36", "Pisces 5°58′", "3 Mar 12:32", "Aquarius 20°55′", "21 d 18 h 56 m", "15°03′"],
          ["2", "10 Jun 18:15", "Cancer 6°21′", "4 Jul 19:39", "Gemini 27°28′", "24 d 01 h 24 m", "8°53′"],
          ["3", "7 Oct 14:37", "Scorpio 4°55′", "28 Oct 14:11", "Libra 19°18′", "20 d 23 h 34 m", "15°37′"],
        ],
      },
    },
    {
      title: "Outer-planet and Mars stations in 2027",
      summary:
        "Slow planets station once or twice a year. Mars turns retrograde in Virgo on 10 January and backs into Leo before turning direct on 1 April.",
      table: {
        caption: "Planetary stations 2027 other than Mercury (UTC, tropical)",
        columns: ["Planet", "Station", "UTC", "Position"],
        rows: [
          ["Mars", "Retrograde", "10 Jan 12:59", "Virgo 10°25′"],
          ["Uranus", "Direct", "8 Feb 12:29", "Gemini 1°40′"],
          ["Mars", "Direct", "1 Apr 14:08", "Leo 20°55′"],
          ["Jupiter", "Direct", "13 Apr 02:11", "Leo 16°59′"],
          ["Pluto", "Retrograde", "8 May 12:54", "Aquarius 7°10′"],
          ["Neptune", "Retrograde", "9 Jul 22:41", "Aries 6°39′"],
          ["Saturn", "Retrograde", "9 Aug 18:06", "Aries 27°52′"],
          ["Uranus", "Retrograde", "15 Sep 09:10", "Gemini 9°57′"],
          ["Pluto", "Direct", "18 Oct 03:52", "Aquarius 4°44′"],
          ["Neptune", "Direct", "15 Dec 09:06", "Aries 3°51′"],
          ["Saturn", "Direct", "24 Dec 02:47", "Aries 21°01′"],
        ],
      },
    },
    {
      title: "From UTC to your clock",
      summary:
        "One instant, five local times. In July the US and UK are on daylight time and Sydney is not, so the offsets differ from January — and Mercury’s July station lands on 5 July in Delhi and Sydney.",
      table: {
        caption: "Two 2027 instants converted with IANA time zones",
        columns: ["Event", "UTC", "New York", "Los Angeles", "London", "New Delhi", "Sydney"],
        rows: [
          ["Full Moon in Leo", "22 Jan 12:17", "22 Jan 07:17 EST", "22 Jan 04:17 PST", "22 Jan 12:17 GMT", "22 Jan 17:47 IST", "22 Jan 23:17 AEDT"],
          ["Mercury stations direct", "4 Jul 19:39", "4 Jul 15:39 EDT", "4 Jul 12:39 PDT", "4 Jul 20:39 BST", "5 Jul 01:09 IST", "5 Jul 05:39 AEST"],
        ],
      },
    },
  ],
  results: {
    heading: "Results: 2027 at a glance",
    caption: "Counts from the 2026–2028 sky-events data (UTC)",
    columns: ["Item", "Count", "Detail"],
    rows: [
      ["Mercury retrograde cycles", "3", "About 66.8 days retrograde in total"],
      ["Venus retrograde", "0", "Last direct station 14 Nov 2026 (Libra 22°51′); next retrograde 10 May 2028 (Gemini 19°41′)"],
      ["Planetary stations", "17", "6 Mercury, 2 Mars, 1 Jupiter, 2 Saturn, 2 Uranus, 2 Neptune, 2 Pluto"],
      ["New Moons", "13", "Two in August: 2 Aug 10:05 and 31 Aug 17:41"],
      ["Full Moons", "12", "22 Jan 12:17 (Leo) to 13 Dec 16:09 (Gemini)"],
      ["Eclipses", "5", "2 solar (annular 6 Feb, total 2 Aug) and 3 penumbral lunar (20 Feb, 18 Jul, 17 Aug)"],
    ],
  },
  mistakes: [
    {
      mistake: "Reading the UTC column as local time",
      fix: "Mercury stations direct at 19:39 UTC on 4 July 2027, which is already 5 July in India (01:09 IST) and Australia (05:39 AEST).",
    },
    {
      mistake: "Treating the station day as the whole retrograde",
      fix: "A station is an instant. Mercury is retrograde for about 22, 24 and 21 days in its three 2027 cycles.",
    },
    {
      mistake: "Mixing tropical and sidereal sign names",
      fix: "Positions here are tropical. Subtract about 24°14′ (Lahiri) for sidereal: Mercury’s 9 Feb station at Pisces 5°58′ is Aquarius 11°44′ sidereal.",
    },
    {
      mistake: "Forgetting the daylight-saving switch",
      fix: "US clocks change on 14 March and 7 November 2027, the UK on 28 March and 31 October, Sydney on 4 April and 3 October. Local columns already apply this.",
    },
    {
      mistake: "Expecting one New Moon per month",
      fix: "2027 has 13 New Moons; August has two (2 and 31 August UTC).",
    },
  ],
  faqHeading: "2027 calendar questions",
  faqs: [
    {
      question: "How many times is Mercury retrograde in 2027?",
      answer:
        "Three times (UTC): 9 February to 3 March (Pisces back into Aquarius), 10 June to 4 July (Cancer back into Gemini), and 7 to 28 October (Scorpio back into Libra).",
    },
    {
      question: "Is Venus retrograde in 2027?",
      answer:
        "No. Venus last turned direct on 14 November 2026 at Libra 22°51′ and next stations retrograde on 10 May 2028 at Gemini 19°41′.",
    },
    {
      question: "How many eclipses are there in 2027?",
      answer:
        "Five (UTC maxima): an annular solar eclipse on 6 February in Aquarius, penumbral lunar eclipses on 20 February, 18 July and 17 August, and the total solar eclipse of 2 August in Leo. Each is in the calendar table above with local times.",
    },
    {
      question: "Which time zones does the calendar use?",
      answer:
        "UTC is the master time. Local columns convert it for US Eastern, US Pacific, UK and Australia Eastern with IANA time zones, so daylight saving is applied on the right dates.",
    },
    {
      question: "Are the positions tropical or sidereal?",
      answer:
        "Tropical, geocentric apparent. For Vedic (sidereal Lahiri) positions subtract about 24°14′ in 2027, or use the planetary positions tool.",
    },
  ],
  related: [
    coreLink("/astrology/moon-phase"),
    coreLink("/astrology/retrogrades-today"),
    coreLink("/panchang"),
  ],
  hub: coreLink("/astrology/transit-calendar"),
};
