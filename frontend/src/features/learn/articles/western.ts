// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

// SAMPLE MODULE: long prose strings are placeholders in the public AGPL source.
// Production overlays the original from the private content package (src-content/).
import { SYNASTRY_RELATED, WESTERN_CHART_RELATED } from "@/features/learn/related";
import type { LearnArticle } from "@/features/learn/types";

export const WESTERN_ARTICLES: LearnArticle[] = [
  {
    slug: "natal-chart",
    title: "Sample copy.",
    kicker: "Western astrology",
    description:
      "Sample copy.",
    group: "western",
    related: [
      { href: "/astrology/western-natal-chart", label: "Birth Chart" },
      ...WESTERN_CHART_RELATED,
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
    slug: "aspects",
    title: "The major aspects",
    kicker: "Western astrology",
    description:
      "Sample copy.",
    group: "western",
    related: [
      { href: "/astrology/synastry", label: "Compare two charts" },
      { href: "/astrology/western-natal-chart", label: "Birth Chart" },
      { href: "/learn/synastry", label: "What is synastry?" },
      { href: "/learn/natal-chart", label: "Sample copy." },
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
        ],
      },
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
    slug: "synastry",
    title: "What is synastry?",
    kicker: "Relationship astrology",
    description:
      "Sample copy.",
    group: "western",
    related: SYNASTRY_RELATED,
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
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "transits",
    title: "Sample copy.",
    kicker: "Western astrology",
    description:
      "Sample copy.",
    group: "western",
    related: [
      { href: "/learn/natal-chart", label: "Sample copy." },
      { href: "/learn/aspects", label: "The major aspects" },
      { href: "/astrology/birth-chart", label: "Sample copy." },
      { href: "/panchang", label: "Sample copy." },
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
];
