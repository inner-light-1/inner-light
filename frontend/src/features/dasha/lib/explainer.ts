// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { FaqItem } from "@/lib/seo/jsonld";

export const DASHA_FAQS: FaqItem[] = [
  {
    question: "What is Vimshottari Dasha?",
    answer:
      "Vimshottari is the 120-year dasha system of Vedic astrology. The Moon’s Nakshatra at birth sets which planetary period is already running, and how much of it remains. From there the nine Mahadashas unfold: Ketu, Venus, Sun, Moon, Mars, Rahu, Jupiter, Saturn, Mercury.",
  },
  {
    question: "What is a Mahadasha?",
    answer:
      "A Mahadasha is a long planetary period. Each of the nine Grahas rules a fixed length, and together they total 120 years: Ketu 7, Venus 20, Sun 6, Moon 10, Mars 7, Rahu 18, Jupiter 16, Saturn 19, Mercury 17.",
  },
  {
    question: "What is an Antardasha?",
    answer:
      "An Antardasha is a sub-period inside a Mahadasha. The same nine lords cycle inside each great period, so a Jupiter Mahadasha contains a Saturn Antardasha, a Mercury Antardasha, and so on.",
  },
  {
    question: "What is a Pratyantardasha?",
    answer:
      "A Pratyantardasha is the next smaller division inside an Antardasha. Inner Light shows the nine Pratyantardashas of the current Antardasha when the dasha engine returns three levels.",
  },
  {
    question: "Why is birth time required?",
    answer:
      "The opening balance depends on the Moon’s exact longitude in its Nakshatra. An unknown or midnight time can put the Moon in the wrong Nakshatra and start the wrong Mahadasha.",
  },
];
