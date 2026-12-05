// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { PageAd } from "@/shared/components/PageAd";

import { EditorialSections } from "@/features/content/components/EditorialSections";
import { FaqList } from "@/features/content/components/FaqList";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { NUMEROLOGY_RELATED } from "@/features/learn/related";
import { NUMEROLOGY_FAQS } from "@/features/numerology/lib/explainer";

const SECTIONS = [
  {
    heading: "What this calculator returns",
    kicker: "Numerology",
    paragraphs: [
      "Numerology uses names and dates rather than planetary positions. The calculations on this page follow the selected Pythagorean or Chaldean system. Birth-day number (Mulank), Life Path, pinnacles, challenges, personal year, month, and day, and the Lo Shu grid come from dates. Destiny, Soul Urge, Personality, karmic lessons, and hidden passion come from the name.",
    ],
  },
  {
    heading: "Birth day and Life Path",
    paragraphs: [
      "Birth-day number (Mulank) is the calendar day reduced, with 11 and 22 kept when they appear. Life Path (Bhagyank) is the digit sum of the full birth date. In the Pythagorean setting used here, 11, 22, and 33 are kept when they appear. Neither number changes when you switch letter systems, because they are not taken from the name.",
    ],
  },
  {
    heading: "Destiny, Soul Urge, and Personality",
    paragraphs: [
      "Destiny (Expression) is the sum of every letter in the name. Soul Urge is the vowels. Personality is the consonants. Destiny is how the name is expressed, Soul Urge is inner motivation, and Personality is the outer impression. Pythagorean letters run 1–9; Cheiro’s Chaldean chart runs 1–8 and reduces name numbers to a single digit.",
    ],
  },
  {
    heading: "Maturity, karmic lessons, hidden passion, pinnacles",
    paragraphs: [
      "Maturity is Life Path plus Destiny, then reduced — the tone of later life. Karmic lessons are the digits 1–9 missing from the name’s Pythagorean letter values. Hidden passion is the letter value that occurs most often. The four pinnacles are periods of life counted from the birth date, each with its own number. The four challenges use the same month, day, and year pairs as absolute differences; 0 is a real result.",
    ],
  },
  {
    heading: "Personal year, month, and day",
    paragraphs: [
      "Personal Year is built from the birth month and day plus the target year. Personal Month nests inside that year; Personal Day inside that month. They describe the current calendar cycle sitting on top of Life Path, not a second birth number.",
    ],
  },
  {
    heading: "The Lo Shu grid",
    paragraphs: [
      "The Lo Shu is the traditional 3×3 square whose rows, columns, and diagonals sum to 15: 4 9 2 / 3 5 7 / 8 1 6. The birth date does not rearrange those digits. It only counts how often each of 1–9 appears in the day, month, and year. A filled cell repeats the palace digit once for each hit (so two 4s show as 4, 4). Empty cells are digits the date never uses. The name is not part of this grid.",
    ],
  },
];

export function NumerologyEducation() {
  return (
    <div className="flex flex-col gap-10 border-t border-outline-variant pt-8">
      <EditorialSections sections={SECTIONS} />
      <FaqList items={NUMEROLOGY_FAQS} />
      <PageAd slot="lower" />
      <RelatedLinks links={NUMEROLOGY_RELATED} page="numerology" />
    </div>
  );
}
