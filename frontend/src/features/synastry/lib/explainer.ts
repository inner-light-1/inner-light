// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export const SYNASTRY_EXPLAINER_HEADING = "What is synastry?";

export const SYNASTRY_EXPLAINER_BODY = `Synastry compares two birth charts. Inner Light calculates two tropical natal charts and lists the major aspects between them — conjunction, opposition, trine, square, and sextile — with angle and orb. When both birth times are known, house overlays can appear, Ashta Koota is scored from the two Moons out of 36, and each Vedic D1 chart can include a Mangal Dosha count from Mars.`;

export const SYNASTRY_FAQ = {
  question: SYNASTRY_EXPLAINER_HEADING,
  answer: SYNASTRY_EXPLAINER_BODY,
} as const;

export const SYNASTRY_FAQS = [
  SYNASTRY_FAQ,
  {
    question: "What is an orb?",
    answer:
      "An orb is how far the measured angle may differ from the exact aspect and still be counted. A square is exact at 90°. If two planets are 93° apart, the orb is 3°.",
  },
  {
    question: "What is Ashta Koota?",
    answer:
      "Ashta Koota, or Guna Milan, scores eight factors from the two Moon signs and Nakshatras, totaling 36 points. It is a Vedic matching table, listed separately from the Western aspects.",
  },
];
