import { coreLink } from "@/features/content/recoveryEnrichment/coreLinks";
import {
  AUTHOR_LINE,
  SOURCE_IANA,
  SOURCE_SKY_EVENTS,
  SOURCE_SWISS_EPHEMERIS,
} from "@/features/content/recoveryEnrichment/content/shared";
import type { CoreEnrichmentContent } from "@/features/content/recoveryEnrichment/types";

export const MOON_PHASE_ENRICHMENT: CoreEnrichmentContent = {
  path: "/astrology/moon-phase",
  id: "moon-phase",
  kicker: "How the phase is measured",
  intro: `The Moon’s phase is one angle: how far the Moon has moved ahead of the Sun along the ecliptic, called the elongation. New Moon is 0°, First Quarter 90°, Full Moon 180°, Last Quarter 270°. Illumination follows from that angle. ${AUTHOR_LINE}`,
  method: {
    steps: [
      "Compute the geocentric apparent tropical longitudes of the Sun and Moon with the Swiss Ephemeris.",
      "Elongation = Moon longitude − Sun longitude, wrapped to 0–360°.",
      "Illuminated fraction comes from the Swiss Ephemeris phase angle; the quick check is (1 − cos elongation) ÷ 2.",
      "Principal phase instants are solved where the elongation is exactly 0°, 90°, 180° and 270°, rounded to the minute in UTC.",
      "Local dates and times are converted with the IANA time zone database.",
    ],
    sources: [SOURCE_SWISS_EPHEMERIS, SOURCE_SKY_EVENTS, SOURCE_IANA],
  },
  examples: [
    {
      title: "Illumination through the first half of January 2027",
      summary:
        "Five instants from New Moon to Full Moon. The Swiss Ephemeris value and the (1 − cos E) ÷ 2 shortcut agree within about 0.15 percentage points; the small gap comes from the Moon’s latitude and distance.",
      table: {
        caption: "Sun–Moon elongation and illuminated fraction, January 2027",
        columns: ["Instant (UTC)", "Elongation", "Illuminated (Swiss Ephemeris)", "(1 − cos E) ÷ 2", "Phase"],
        rows: [
          ["7 Jan 2027 20:24", "359.997°", "0.06%", "0.00%", "New Moon"],
          ["11 Jan 2027 12:00", "39.680°", "11.58%", "11.53%", "Waxing crescent"],
          ["15 Jan 2027 20:35", "90.004°", "50.13%", "50.00%", "First Quarter"],
          ["19 Jan 2027 00:00", "130.674°", "82.54%", "82.59%", "Waxing gibbous"],
          ["22 Jan 2027 12:17", "179.996°", "99.98%", "100.00%", "Full Moon"],
        ],
      },
    },
    {
      title: "Lunation length is not a fixed 29.5 days",
      summary:
        "The mean synodic month is 29.5306 days, but each real lunation is longer or shorter because the Moon’s orbit is elliptical. Three 2027 lunations from the same data file differ by more than half a day.",
      table: {
        caption: "New Moon to New Moon, 2027 (UTC)",
        columns: ["From New Moon", "To New Moon", "Length", "Days"],
        rows: [
          ["7 Jan 20:24", "6 Feb 15:56", "29 d 19 h 32 m", "29.814"],
          ["6 Feb 15:56", "8 Mar 09:29", "29 d 17 h 33 m", "29.731"],
          ["4 Jul 03:02", "2 Aug 10:05", "29 d 07 h 03 m", "29.294"],
        ],
      },
    },
    {
      title: "Reading one day: 5 December 2026",
      summary:
        "At 12:00 UTC the Moon is 320.5° ahead of the Sun, so it is past Last Quarter and thinning toward New Moon.",
      table: {
        caption: "Moon on 5 Dec 2026, 12:00 UTC",
        columns: ["Quantity", "Value", "How it is found"],
        rows: [
          ["Elongation", "320.497°", "Moon − Sun longitude"],
          ["Illuminated", "11.61%", "Swiss Ephemeris phase angle 140.16°"],
          ["Phase", "Waning crescent", "Between 270° and 360°"],
          ["Previous Last Quarter", "1 Dec 2026 06:09 UTC", "Elongation 270°, Moon in Virgo"],
          ["Next New Moon", "9 Dec 2026 00:52 UTC", "Elongation 0°, Moon in Sagittarius"],
          ["Moon age", "26.2 days", "Since New Moon of 9 Nov 2026 07:02 UTC"],
        ],
      },
    },
  ],
  results: {
    heading: "Results: every Full Moon of 2027",
    caption: "Full Moon instants (elongation 180°), Moon sign tropical",
    columns: ["Full Moon", "UTC", "India (IST)", "Moon sign"],
    rows: [
      ["January", "22 Jan 12:17", "22 Jan 17:47", "Leo"],
      ["February", "20 Feb 23:24", "21 Feb 04:54", "Virgo"],
      ["March", "22 Mar 10:44", "22 Mar 16:14", "Libra"],
      ["April", "20 Apr 22:27", "21 Apr 03:57", "Scorpio"],
      ["May", "20 May 10:59", "20 May 16:29", "Scorpio"],
      ["June", "19 Jun 00:44", "19 Jun 06:14", "Sagittarius"],
      ["July", "18 Jul 15:45", "18 Jul 21:15", "Capricorn"],
      ["August", "17 Aug 07:29", "17 Aug 12:59", "Aquarius"],
      ["September", "15 Sep 23:04", "16 Sep 04:34", "Pisces"],
      ["October", "15 Oct 13:47", "15 Oct 19:17", "Aries"],
      ["November", "14 Nov 03:26", "14 Nov 08:56", "Taurus"],
      ["December", "13 Dec 16:09", "13 Dec 21:39", "Gemini"],
    ],
    note: "Two Full Moons fall in Scorpio in 2027 (20 April at 0° and 20 May near 29°), because the Sun is at the start and end of Taurus.",
  },
  mistakes: [
    {
      mistake: "Calling any bright Moon “full”",
      fix: "Full Moon is one instant (elongation 180°). On 19 Jan 2027 the Moon is already 82.5% lit but three and a half days short of full.",
    },
    {
      mistake: "Assuming a 29.5-day cycle for planning",
      fix: "Real lunations in 2027 run from about 29.29 to 29.81 days. Use the solved New Moon instants, not a fixed count.",
    },
    {
      mistake: "Reading UTC as your local date",
      fix: "The 20 February 2027 Full Moon at 23:24 UTC is 21 February in India (04:54 IST).",
    },
    {
      mistake: "Confusing illumination with Moon age",
      fix: "Illumination is the lit fraction; age is days since New Moon. 26.2 days old on 5 Dec 2026 still shows 11.6% lit.",
    },
    {
      mistake: "Mixing the tropical Moon sign with the sidereal one",
      fix: "Moon signs on this page are tropical. For the Vedic (sidereal) Moon sign and nakshatra subtract the Lahiri ayanamsha of about 24°14′.",
    },
  ],
  faqHeading: "Moon phase calculation questions",
  faqs: [
    {
      question: "How is the Moon phase calculated?",
      answer:
        "From the elongation: the Moon’s longitude minus the Sun’s, both from the Swiss Ephemeris. 0° is New Moon, 90° First Quarter, 180° Full Moon and 270° Last Quarter; everything in between is a crescent or gibbous phase.",
    },
    {
      question: "What does illumination percentage mean?",
      answer:
        "The fraction of the Moon’s disc lit by the Sun as seen from Earth. At First Quarter on 15 January 2027 (20:35 UTC) it is 50.13%; at Full Moon on 22 January (12:17 UTC) it is 99.98%.",
    },
    {
      question: "How many Full Moons are there in 2027?",
      answer:
        "Twelve, from 22 January 12:17 UTC (Moon in Leo) to 13 December 16:09 UTC (Moon in Gemini). There are thirteen New Moons, with two in August: 2 August and 31 August.",
    },
    {
      question: "Why does the Full Moon date differ between countries?",
      answer:
        "The instant is the same everywhere; the calendar date depends on your time zone. The 15 September 2027 Full Moon at 23:04 UTC falls on 16 September at 04:34 in India.",
    },
    {
      question: "How long is a lunar month?",
      answer:
        "On average 29.5306 days, but individual lunations vary. In 2027 the New Moon of 7 January to 6 February lasts 29.814 days, while 4 July to 2 August lasts 29.294 days.",
    },
  ],
  related: [
    coreLink("/astrology/retrogrades-today"),
    coreLink("/astrology/transit-calendar"),
    coreLink("/tools/moon-nakshatra"),
  ],
  hub: coreLink("/astrology/2027-calendar"),
};
