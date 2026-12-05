// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { EditorialSection } from "@/features/content/components/EditorialSections";
import type { FaqItem } from "@/lib/seo/jsonld";

export const PANCHANG_EXPLAINER_HEADING = "What is Panchang?";

export const PANCHANG_EXPLAINER_BODY = `Panchang means five limbs. Tithi is the lunar day from the angle between the Sun and Moon (12 degrees per tithi). Vara is the weekday. Nakshatra is the Moon's mansion among 27 (from sidereal longitude). Yoga is another combined Sun-Moon angle; Karana is half of a Tithi. Inner Light fixes the limb names at local sunrise for the city, date, and time zone on this page, using Swiss Ephemeris sky positions for that latitude and longitude. The results table shows those names, limb change times through the civil day, and local sunrise and sunset. Electional rows such as Rahu Kaal and Abhijit Muhurta use the same sunrise-to-sunset divisions. Use it today: read the active Tithi and Nakshatra in the table, then compare Rahu Kaal at /panchang/rahu-kaal with this city's Panchang before you pick a start time.`;

export const PANCHANG_FAQ = {
  question: PANCHANG_EXPLAINER_HEADING,
  answer: PANCHANG_EXPLAINER_BODY,
} as const;

export const PANCHANG_FAQS = [
  PANCHANG_FAQ,
  {
    question: "Why do Panchang times differ by city?",
    answer:
      "Sunrise and the Moon’s position relative to the local horizon depend on longitude and latitude. Limbs are named for sunrise, so two cities can show different Tithis on the same civil date.",
  },
  {
    question: "What is Rahu Kala?",
    answer:
      "Rahu Kala is a weekday portion of daylight, counted from local sunrise and sunset, a poor window for beginning certain activities.",
  },
  {
    question: "How should I use this page today?",
    answer:
      "Read the limb names and change times in the table for this city and date, then compare Rahu Kaal on /panchang/rahu-kaal before you lock in a start time for tradition-sensitive work.",
  },
];

export const RAHU_KAAL_EXPLAINER_BODY = `Rahu Kaal is a period of roughly 90 minutes that occurs once each day, traditionally considered inauspicious for starting new or important undertakings. Its timing depends on the day of the week and on sunrise and sunset for your specific location, which is why the exact hours shift both day to day and city to city.`;

export const RAHU_KAAL_SECTIONS: EditorialSection[] = [
  {
    heading: "How the interval is calculated",
    paragraphs: [
      "Daylight hours (sunrise to sunset) are divided into eight equal segments. Each day of the week has a fixed segment assigned to it as Rahu Kaal. Monday uses the second segment, Saturday uses the third, and so on through a fixed weekly pattern. Because the segments are based on your local sunrise and sunset, not fixed clock hours, the exact start and end time shifts through the year as day length changes, and differs between cities even on the same date.",
    ],
  },
  {
    heading: "Why location matters",
    paragraphs: [
      "Two cities at different longitudes, or different latitudes with different day lengths, will have different sunrise and sunset times on the same date, which shifts every one of the eight daylight segments, Rahu Kaal included. This is why a Rahu Kaal time copied from a different city's almanac won't be accurate for you.",
    ],
  },
  {
    heading: "Traditional use",
    paragraphs: [
      "Rahu Kaal is traditionally avoided for starting new ventures, important travel, or significant purchases, though everyday and ongoing activities aren't typically restricted. This is a matter of tradition and personal or family practice rather than a fixed rule that applies the same way for everyone.",
    ],
  },
];

export const RAHU_KAAL_FAQS: FaqItem[] = [
  {
    question: "Does Rahu Kaal apply the same way every day?",
    answer:
      "No. Each day of the week has a different segment of daylight assigned to it, so both the timing and the specific hour differ depending on which day it is.",
  },
  {
    question: "Is Rahu Kaal the same time everywhere?",
    answer:
      "No. Because it's calculated from your local sunrise and sunset, the same calendar date will show different Rahu Kaal times in different cities.",
  },
  {
    question: "What if I have to do something important during Rahu Kaal?",
    answer:
      "Practices vary by family and region. Many people simply avoid starting brand-new undertakings during this window specifically, while ongoing or unavoidable activities are generally treated as fine.",
  },
  {
    question: "How does Rahu Kaal relate to Choghadiya?",
    answer:
      "Both come from the same tradition of dividing the day into favorable and unfavorable windows, but Choghadiya divides the full day and night into 16 named periods with different qualities, while Rahu Kaal is one specific daily inauspicious window within that broader system.",
  },
];

export const ABHIJIT_EXPLAINER_BODY = `Abhijit Muhurta is a roughly 48-minute window centered on local solar noon, traditionally considered one of the most favorable periods of the day for starting important activities. Unlike Rahu Kaal, which marks a period to avoid, Abhijit Muhurta is generally read as auspicious.`;

export const ABHIJIT_SECTIONS: EditorialSection[] = [
  {
    heading: "How it's calculated",
    paragraphs: [
      "The full period between sunrise and sunset is divided into 15 equal muhurtas. Abhijit is the eighth of these, the one that falls in the middle of the day, centered on local solar noon rather than clock noon. Because it depends on sunrise and sunset, its exact clock time shifts by location and by season.",
    ],
  },
  {
    heading: "Why it's considered favorable",
    paragraphs: [
      "Solar noon is traditionally associated with the Sun at its strongest and most direct position of the day, which is part of why this period is read as auspicious in Vedic timing practices. It's commonly used for starting new ventures, important ceremonies, or significant decisions when a specific muhurta is being sought.",
    ],
  },
  {
    heading: "One exception worth knowing",
    paragraphs: [
      "On Wednesdays, Abhijit Muhurta is traditionally not considered auspicious, despite following the same calculation, because Wednesday is associated with a planetary influence that offsets the usual benefit. This is a detail many general muhurta calculators miss.",
    ],
  },
];

export const ABHIJIT_FAQS: FaqItem[] = [
  {
    question: "Is Abhijit Muhurta always at 12 noon?",
    answer:
      "Not by the clock. It's centered on local solar noon, which shifts through the year, and its exact clock time also depends on your location's sunrise and sunset.",
  },
  {
    question: "Can I use Abhijit Muhurta on any day of the week?",
    answer:
      "Traditionally, Wednesday is the one exception where this period isn't considered auspicious, even though the calculation is identical to other days.",
  },
  {
    question: "How is this different from Rahu Kaal?",
    answer:
      "They're opposites in character. Rahu Kaal is a period traditionally avoided; Abhijit Muhurta is traditionally sought out as favorable. Both are calculated from the same sunrise-to-sunset division of the day, just different segments of it.",
  },
];
