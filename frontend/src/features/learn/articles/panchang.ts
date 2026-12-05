// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

// SAMPLE MODULE: long prose strings are placeholders in the public AGPL source.
// Production overlays the original from the private content package (src-content/).
import { CHOGHADIYA_RELATED, PANCHANG_RELATED } from "@/features/learn/related";
import type { LearnArticle } from "@/features/learn/types";

export const PANCHANG_ARTICLES: LearnArticle[] = [
  {
    slug: "panchang",
    title: "What is Panchang?",
    kicker: "Hindu calendar",
    description:
      "Sample copy.",
    group: "panchang",
    related: [
      { href: "/panchang", label: "Calculate today’s Panchang" },
      ...PANCHANG_RELATED,
    ],
    faqs: [
      {
        question: "Sample copy.",
        answer:
          "Sample copy.",
      },
      {
        question: "Sample copy.",
        answer:
          "Sample copy.",
      },
    ],
    sections: [
      {
        heading: "Sample copy.",
        paragraphs: [
          "Sample copy.",
          "Sample copy.",
        ],
      },
      {
        heading: "Sample copy.",
        paragraphs: [
          "Sample copy.",
        ],
      },
      {
        heading: "Sample copy.",
        paragraphs: [
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "tithi",
    title: "What is Tithi?",
    kicker: "Panchang",
    description:
      "Sample copy.",
    group: "panchang",
    related: [
      { href: "/panchang", label: "Calculate today’s Panchang" },
      { href: "/learn/panchang", label: "What is Panchang?" },
      { href: "/learn/karana", label: "What is Karana?" },
    ],
    faqs: [
      {
        question: "Sample copy.",
        answer:
          "Sample copy.",
      },
    ],
    sections: [
      {
        heading: "Sample copy.",
        paragraphs: [
          "Sample copy.",
          "Sample copy.",
        ],
      },
      {
        heading: "Sample copy.",
        paragraphs: [
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "yoga",
    title: "Sample copy.",
    kicker: "Panchang",
    description:
      "Sample copy.",
    group: "panchang",
    related: [
      { href: "/panchang", label: "Calculate today’s Panchang" },
      { href: "/learn/panchang", label: "What is Panchang?" },
      { href: "/learn/tithi", label: "What is Tithi?" },
    ],
    faqs: [
      {
        question: "Sample copy.",
        answer:
          "Sample copy.",
      },
    ],
    sections: [
      {
        heading: "Twenty-seven daily names",
        paragraphs: [
          "Sample copy.",
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "karana",
    title: "What is Karana?",
    kicker: "Panchang",
    description:
      "Sample copy.",
    group: "panchang",
    related: [
      { href: "/panchang", label: "Calculate today’s Panchang" },
      { href: "/learn/tithi", label: "What is Tithi?" },
      { href: "/learn/panchang", label: "What is Panchang?" },
    ],
    faqs: [
      {
        question: "Sample copy.",
        answer:
          "Sample copy.",
      },
    ],
    sections: [
      {
        heading: "Sample copy.",
        paragraphs: [
          "Sample copy.",
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "rahu-kala",
    title: "Sample copy.",
    kicker: "Panchang",
    description:
      "Sample copy.",
    group: "panchang",
    related: [
      { href: "/panchang", label: "Calculate today’s Panchang" },
      { href: "/learn/panchang", label: "What is Panchang?" },
      { href: "/learn/choghadiya", label: "What is Choghadiya?" },
    ],
    faqs: [
      {
        question: "Sample copy.",
        answer:
          "Sample copy.",
      },
    ],
    sections: [
      {
        heading: "Sample copy.",
        paragraphs: [
          "Sample copy.",
          "Sample copy.",
        ],
      },
      {
        heading: "Sample copy.",
        paragraphs: [
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "choghadiya",
    title: "What is Choghadiya?",
    kicker: "Electional time",
    description:
      "Sample copy.",
    group: "panchang",
    related: CHOGHADIYA_RELATED,
    faqs: [
      {
        question: "Sample copy.",
        answer:
          "Sample copy.",
      },
      {
        question: "Sample copy.",
        answer:
          "Sample copy.",
      },
    ],
    sections: [
      {
        heading: "Sample copy.",
        paragraphs: [
          "Sample copy.",
          "Sample copy.",
        ],
      },
      {
        heading: "The seven names",
        paragraphs: [
          "Sample copy.",
        ],
      },
      {
        heading: "Sample copy.",
        paragraphs: [
          "Sample copy.",
        ],
      },
    ],
  },
];
