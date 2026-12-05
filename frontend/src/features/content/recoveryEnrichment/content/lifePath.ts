import { coreLink } from "@/features/content/recoveryEnrichment/coreLinks";
import { AUTHOR_LINE } from "@/features/content/recoveryEnrichment/content/shared";
import type { CoreEnrichmentContent } from "@/features/content/recoveryEnrichment/types";

export const LIFE_PATH_ENRICHMENT: CoreEnrichmentContent = {
  path: "/numerology/life-path-calculator",
  id: "life-path",
  kicker: "The arithmetic behind your number",
  intro: `The calculator uses the Pythagorean component method: reduce the month, the day and the year separately, add the three, and reduce again — keeping 11, 22 and 33 whenever they appear. The examples below are the exact steps the calculator runs. ${AUTHOR_LINE}`,
  method: {
    steps: [
      "Write the birth date as month, day and year on the Gregorian calendar.",
      "Reduce each part by adding its digits until one digit remains, but stop at 11, 22 or 33.",
      "Add the three reduced parts.",
      "Reduce the total the same way, again keeping 11, 22 or 33.",
      "Show master numbers with their root: 11/2, 22/4, 33/6.",
    ],
    sources: [
      {
        label: "Pythagorean numerology (component method)",
        detail:
          "Month, day and year reduced separately before the final sum, masters kept at every stage — the rule in the Inner Light lifePathNumber function.",
      },
      {
        label: "Gregorian civil birth date",
        detail:
          "The date on the birth record. Birth time, place and name do not change the Life Path.",
      },
    ],
  },
  examples: [
    {
      title: "A plain number: 14 July 1990",
      summary: "No master numbers appear, so every part reduces to one digit and the total 13 reduces to 4.",
      table: {
        caption: "14 July 1990 → Life Path 4",
        columns: ["Part", "Value", "Reduction", "Reduced"],
        rows: [
          ["Month", "7", "7", "7"],
          ["Day", "14", "1 + 4", "5"],
          ["Year", "1990", "1 + 9 + 9 + 0 = 19 → 1 + 9 = 10 → 1 + 0", "1"],
          ["Total", "7 + 5 + 1", "13 → 1 + 3", "4"],
        ],
      },
    },
    {
      title: "Master numbers kept: 29 November 1987",
      summary:
        "Month 11 and day 29 → 11 are both masters and are not reduced. The total 29 reduces to 11, which is kept, so the Life Path is 11/2.",
      table: {
        caption: "29 November 1987 → Life Path 11/2",
        columns: ["Part", "Value", "Reduction", "Reduced"],
        rows: [
          ["Month", "11", "Master — kept", "11"],
          ["Day", "29", "2 + 9 = 11 — kept", "11"],
          ["Year", "1987", "1 + 9 + 8 + 7 = 25 → 2 + 5", "7"],
          ["Total", "11 + 11 + 7", "29 → 2 + 9 = 11 — kept", "11/2"],
        ],
      },
    },
    {
      title: "When the two common methods disagree",
      summary:
        "Adding all eight digits at once gives the same root number, but it can hide or create a master number. The calculator always shows the component result.",
      table: {
        caption: "Component method vs full digit string",
        columns: ["Birth date", "Component working", "Component result", "All digits at once", "Full-string result"],
        rows: [
          ["3 January 1960", "1 + 3 + (1960 → 16 → 7) = 11", "11/2", "1+9+6+0+0+1+0+3 = 20 → 2", "2"],
          ["31 August 1961", "8 + (31 → 4) + (1961 → 17 → 8) = 20 → 2", "2", "1+9+6+1+0+8+3+1 = 29 → 11", "11/2"],
        ],
      },
    },
  ],
  results: {
    heading: "Results: sample dates through the calculator",
    caption: "Life Path from the component method (masters kept)",
    columns: ["Birth date", "Month", "Day", "Year", "Sum", "Life Path"],
    rows: [
      ["1 January 2000", "1", "1", "2000 → 2", "4", "4"],
      ["14 July 1990", "7", "14 → 5", "1990 → 1", "13", "4"],
      ["29 November 1987", "11", "29 → 11", "1987 → 7", "29", "11/2"],
      ["2 November 1980", "11", "2", "1980 → 9", "22", "22/4"],
      ["11 November 2009", "11", "11", "2009 → 11", "33", "33/6"],
      ["3 January 1960", "1", "3", "1960 → 7", "11", "11/2"],
    ],
  },
  mistakes: [
    {
      mistake: "Adding the whole digit string",
      fix: "It can lose or invent a master number. 3 January 1960 is 11/2 by components but 2 by the full string.",
    },
    {
      mistake: "Reducing 11, 22 or 33 too early",
      fix: "Keep masters at every stage. Reducing day 29 all the way to 2 for 29 November 1987 gives 11 + 2 + 7 = 20 → 2 instead of 11/2.",
    },
    {
      mistake: "Using the name or birth time",
      fix: "Life Path uses only the date. The name gives the Expression (Destiny) number; time and place affect astrology charts, not this number.",
    },
    {
      mistake: "Converting to another calendar first",
      fix: "Use the Gregorian civil date on the birth record, not a converted lunar or regional calendar date.",
    },
    {
      mistake: "Using the date in a different time zone",
      fix: "If you were born near midnight, use the date where you were born, as written on the record — not the UTC or a relative’s local date.",
    },
  ],
  faqHeading: "Life Path calculation questions",
  faqs: [
    {
      question: "How does Inner Light calculate the Life Path number?",
      answer:
        "Month, day and year are reduced separately, keeping 11, 22 and 33; the three results are added and reduced again with the same rule. 14 July 1990 gives 7 + 5 + 1 = 13 → 4.",
    },
    {
      question: "What are master numbers?",
      answer:
        "11, 22 and 33. They are not reduced when they appear in a part or in the final total, and the calculator shows them with their root, for example 11/2 for 29 November 1987.",
    },
    {
      question: "Why does another site give me a different Life Path?",
      answer:
        "Some sites add every digit of the date at once. The root digit is the same, but master numbers can differ: 31 August 1961 is 2 by components and 11 by the full digit string.",
    },
    {
      question: "Do birth time or place change the Life Path?",
      answer:
        "No. Only the calendar date is used. Time and place matter for the Moon sign, ascendant and birth chart, not for numerology’s Life Path.",
    },
    {
      question: "Is the Life Path the same as Bhagyank?",
      answer:
        "Yes, Bhagyank (destiny number) is the Indian name for the same full-date total. Moolank is different: it is the day of birth alone, so the 14th gives Moolank 5.",
    },
  ],
  related: [
    coreLink("/astrology/sun-sign-calculator"),
    coreLink("/astrology/birth-chart"),
    coreLink("/astrology/compatibility"),
  ],
  hub: coreLink("/numerology"),
};
