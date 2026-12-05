import { coreLink } from "@/features/content/recoveryEnrichment/coreLinks";
import {
  AUTHOR_LINE,
  SOURCE_SKY_EVENTS,
  SOURCE_SWISS_EPHEMERIS,
} from "@/features/content/recoveryEnrichment/content/shared";
import type { CoreEnrichmentContent } from "@/features/content/recoveryEnrichment/types";

export const VIRGO_WEEKLY_ENRICHMENT: CoreEnrichmentContent = {
  path: "/astrology/horoscope/virgo/weekly",
  id: "virgo-weekly",
  kicker: "How this week is built",
  intro: `The Virgo weekly horoscope is not written from a mood. It is composed from seven real Moon positions, one per day, counted as whole-sign houses from Virgo. The house the Moon visits most becomes the week’s focus. ${AUTHOR_LINE}`,
  method: {
    heading: "Method and sources for the Virgo week",
    steps: [
      "Take the tropical Moon sign at 12:00 UTC for each day from Monday to Sunday (Swiss Ephemeris).",
      "Count the whole-sign house from Virgo: house = ((Moon sign index − Virgo index + 12) mod 12) + 1, with Aries = 0 and Virgo = 5.",
      "The focus house is the one the Moon occupies on the most days; on a tie, the house reached first in the week wins.",
      "Each day row pairs its Moon house with that day’s copy. A Mercury or Venus retrograde on any day adds a retrograde line.",
      "The Sun’s house from Virgo sets the slower background for the month.",
    ],
    sources: [
      SOURCE_SWISS_EPHEMERIS,
      SOURCE_SKY_EVENTS,
      {
        label: "Inner Light horoscope composer",
        detail:
          "Whole-sign house math, majority Moon house for the week, and the house copy bank written for Inner Light.",
      },
    ],
  },
  examples: [
    {
      title: "Week of 30 November – 6 December 2026",
      summary:
        "The Moon passes from late Leo through Virgo, Libra and into Scorpio. Houses 1, 2 and 3 each get two days; house 1 is reached first, so it is the focus: a self-and-body week for Virgo, opened by the Last Quarter Moon in Virgo on 1 December at 06:09 UTC.",
      table: {
        caption: "Moon at 12:00 UTC, houses counted from Virgo",
        columns: ["Date", "Moon sign", "Moon degree", "House from Virgo", "Sun (house)"],
        rows: [
          ["Mon 30 Nov", "Leo", "28.73°", "12th", "Sagittarius 8.29° (4th)"],
          ["Tue 1 Dec", "Virgo", "12.34°", "1st", "Sagittarius 9.30° (4th)"],
          ["Wed 2 Dec", "Virgo", "25.61°", "1st", "Sagittarius 10.31° (4th)"],
          ["Thu 3 Dec", "Libra", "8.59°", "2nd", "Sagittarius 11.33° (4th)"],
          ["Fri 4 Dec", "Libra", "21.32°", "2nd", "Sagittarius 12.34° (4th)"],
          ["Sat 5 Dec", "Scorpio", "3.85°", "3rd", "Sagittarius 13.36° (4th)"],
          ["Sun 6 Dec", "Scorpio", "16.21°", "3rd", "Sagittarius 14.37° (4th)"],
        ],
      },
    },
    {
      title: "Week of 7 – 13 December 2026",
      summary:
        "Four Moon signs in seven days. Capricorn holds the Moon on three days, so the 5th house (creativity, romance, children) is the focus. The New Moon falls in Sagittarius, Virgo’s 4th house, on 9 December at 00:52 UTC.",
      table: {
        caption: "Moon at 12:00 UTC, houses counted from Virgo",
        columns: ["Date", "Moon sign", "Moon degree", "House from Virgo", "Sun (house)"],
        rows: [
          ["Mon 7 Dec", "Scorpio", "28.43°", "3rd", "Sagittarius 15.39° (4th)"],
          ["Tue 8 Dec", "Sagittarius", "10.51°", "4th", "Sagittarius 16.40° (4th)"],
          ["Wed 9 Dec", "Sagittarius", "22.49°", "4th", "Sagittarius 17.42° (4th)"],
          ["Thu 10 Dec", "Capricorn", "4.38°", "5th", "Sagittarius 18.43° (4th)"],
          ["Fri 11 Dec", "Capricorn", "16.20°", "5th", "Sagittarius 19.45° (4th)"],
          ["Sat 12 Dec", "Capricorn", "27.99°", "5th", "Sagittarius 20.47° (4th)"],
          ["Sun 13 Dec", "Aquarius", "9.80°", "6th", "Sagittarius 21.48° (4th)"],
        ],
      },
    },
    {
      title: "The house table for Virgo",
      summary:
        "Every Moon sign maps to one fixed house from Virgo. This is the lookup the composer uses before choosing any copy.",
      table: {
        caption: "Whole-sign houses counted from Virgo",
        columns: ["Moon in", "House from Virgo", "Life area"],
        rows: [
          ["Virgo", "1st", "Self, body, first impressions"],
          ["Libra", "2nd", "Money, values, what you own"],
          ["Scorpio", "3rd", "Messages, siblings, short trips"],
          ["Sagittarius", "4th", "Home, family, foundations"],
          ["Capricorn", "5th", "Creativity, romance, children"],
          ["Aquarius", "6th", "Work routines, health habits"],
          ["Pisces", "7th", "Partners, contracts"],
          ["Aries", "8th", "Shared money, intimacy, debts"],
          ["Taurus", "9th", "Study, travel, beliefs"],
          ["Gemini", "10th", "Career, reputation"],
          ["Cancer", "11th", "Friends, networks, goals"],
          ["Leo", "12th", "Rest, retreat, endings"],
        ],
      },
    },
  ],
  results: {
    heading: "Results: two sample Virgo weeks",
    caption: "Sky inputs per week (all times UTC)",
    columns: ["Week", "Days per Moon house", "Focus house", "Sun house", "Lunation", "Stations"],
    rows: [
      ["30 Nov – 6 Dec 2026", "12th ×1, 1st ×2, 2nd ×2, 3rd ×2", "1st", "4th", "Last Quarter 1 Dec 06:09 in Virgo (1st)", "None; Mercury and Venus direct"],
      ["7 – 13 Dec 2026", "3rd ×1, 4th ×2, 5th ×3, 6th ×1", "5th", "4th", "New Moon 9 Dec 00:52 in Sagittarius (4th)", "Saturn direct 10 Dec, Neptune direct 12 Dec (Aries, 8th); Jupiter retrograde 13 Dec (Leo, 12th)"],
    ],
  },
  mistakes: [
    {
      mistake: "Reading the whole week as one Moon sign",
      fix: "The Moon changes sign about every 2.5 days. The week of 7–13 December 2026 has four Moon signs, so read the day rows as well as the focus.",
    },
    {
      mistake: "Using sidereal Virgo dates",
      fix: "This horoscope is tropical. In 2026 the Sun entered tropical Virgo on 23 August; sidereal Virgo did not begin until 17 September.",
    },
    {
      mistake: "Treating every station as a retrograde warning",
      fix: "Only Mercury and Venus retrogrades add the retrograde line. Jupiter turning retrograde in Leo on 13 December 2026 is slow background in Virgo’s 12th house.",
    },
    {
      mistake: "Expecting your local midnight Moon sign",
      fix: "Each day is sampled at 12:00 UTC (17:30 in India, 04:00 in Los Angeles). A Moon ingress late in the UTC day shows on the next row.",
    },
    {
      mistake: "Using a rising sign reading as a Sun sign reading",
      fix: "This page counts houses from Sun sign Virgo. If Virgo is your rising sign, the same houses apply to you more literally; check it with the Ascendant calculator.",
    },
  ],
  faqHeading: "Virgo weekly horoscope questions",
  faqs: [
    {
      question: "How is the Virgo weekly horoscope calculated?",
      answer:
        "Inner Light takes the tropical Moon sign at 12:00 UTC for each day from Monday to Sunday, counts whole-sign houses from Virgo, and makes the most-visited house the week’s focus. Retrograde Mercury or Venus adds a separate line.",
    },
    {
      question: "What is the focus house for Virgo on 7–13 December 2026?",
      answer:
        "The 5th house. The Moon is in Capricorn on Thursday, Friday and Saturday, three of the seven days, which is more than any other sign that week.",
    },
    {
      question: "Is this tropical or sidereal Virgo?",
      answer:
        "Tropical. In 2026 the Sun was in tropical Virgo from 23 August 02:18 UTC to 23 September 00:05 UTC. Vedic (sidereal) Kanya runs about 24 days later.",
    },
    {
      question: "When does the Virgo week start and end?",
      answer:
        "Monday to Sunday by UTC dates. Each day is a 12:00 UTC sky snapshot, so the rows line up with the daily Virgo horoscope for the same dates.",
    },
    {
      question: "Why do the Virgo daily and weekly readings differ?",
      answer:
        "The daily reading uses one day’s Moon house. The weekly reading summarises seven of them and leads with the majority house, so a single day can point somewhere else.",
    },
  ],
  related: [
    coreLink("/astrology/horoscope/virgo"),
    coreLink("/astrology/signs/virgo"),
    coreLink("/astrology/moon-phase"),
  ],
  hub: coreLink("/astrology/horoscope"),
};
