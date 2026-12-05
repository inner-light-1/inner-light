// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { EditorialSection } from "@/features/content/components/EditorialSections";
import type { FaqItem } from "@/lib/seo/jsonld";

export const NUMEROLOGY_EXPLAINER_HEADING = "How these numbers are calculated";

export const NUMEROLOGY_EXPLAINER_BODY = `Numerology here uses a name and dates, not a sky map. Pythagorean letters run 1–9 and keep master numbers 11, 22, and 33 when they appear. Cheiro’s Chaldean chart maps letters to 1–8; name numbers reduce to a single digit. Birth-day number, Life Path, personal year, month, and day, the four pinnacles, and the four challenges come from dates. Destiny, Soul Urge, and Personality come from the name. Maturity is Life Path plus Destiny, reduced. Karmic lessons are digits 1–9 missing from the name’s Pythagorean values; hidden passion is the most frequent of those values. Planet, weekday, and harmonic numbers follow Cheiro’s Book of Numbers. The Lo Shu grid counts digits 1–9 in the birth date only.`;

export const NUMEROLOGY_FAQ = {
  question: NUMEROLOGY_EXPLAINER_HEADING,
  answer: NUMEROLOGY_EXPLAINER_BODY,
} as const;

export const NUMEROLOGY_FAQS = [
  NUMEROLOGY_FAQ,
  {
    question: "What is the difference between Pythagorean and Chaldean?",
    answer:
      "The letter charts differ. Pythagorean maps A–Z onto 1–9. Cheiro’s Chaldean chart maps letters onto 1–8. Life Path and the date cycles stay the same when you switch; name numbers change.",
  },
  {
    question: "What name should I enter?",
    answer:
      "Enter the full name you want calculated, spelled as you use it. Different spellings produce different letter sums. The calculator uses that one name.",
  },
];

export const LIFE_PATH_EXPLAINER_BODY = `Your Life Path number comes from adding together every digit in your full birth date, then reducing the result to a single digit, unless it lands on 11, 22, or 33, which are kept as master numbers. In numerology, it's usually read as the broadest number in your profile: the general direction and lessons a person's life tends to move through, rather than a prediction of specific events.

Unlike your Destiny or Soul Urge number, which come from your name, the Life Path number depends only on your birth date, so it never changes and doesn't depend on which name you go by.`;

export const LIFE_PATH_SECTIONS: EditorialSection[] = [
  {
    heading: "How it's calculated",
    paragraphs: [
      "We add the digits of your birth day, month, and year separately, reduce each to a single digit or master number, then add those three results together and reduce again. Master numbers (11, 22, 33) are preserved at any stage of the reduction rather than being collapsed further, since numerology treats them as carrying their own distinct meaning.",
    ],
  },
  {
    heading: "Pythagorean vs Chaldean",
    paragraphs: [
      "This calculator uses the Pythagorean method, the more common system in modern Western numerology, based on straightforward digit reduction. The older Chaldean system assigns different values to letters (relevant for your Destiny and Soul Urge numbers, not the Life Path, which is date-based in both systems) and doesn't reduce master numbers the same way. If a number reads differently on a site using Chaldean numerology, that's the system difference, not a calculation error.",
    ],
  },
];

export const LIFE_PATH_FAQS: FaqItem[] = [
  {
    question: "Why did I get an 11, 22, or 33 instead of a single digit?",
    answer:
      "These are master numbers. Numerology treats them as carrying extra significance, so they're kept unreduced rather than being added down to a single digit like 2 (11), 4 (22), or 6 (33).",
  },
  {
    question: "Does my Life Path number ever change?",
    answer:
      "No. It's calculated purely from your birth date, which is fixed, so the number stays the same for your entire life.",
  },
  {
    question: "Is a higher Life Path number better than a lower one?",
    answer:
      "No. Numerology doesn't rank numbers as better or worse, each one describes a different pattern or set of tendencies, not a score.",
  },
];
