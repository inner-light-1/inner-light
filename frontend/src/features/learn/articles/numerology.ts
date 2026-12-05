// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

// SAMPLE MODULE: long prose strings are placeholders in the public AGPL source.
// Production overlays the original from the private content package (src-content/).
import { NUMEROLOGY_RELATED } from "@/features/learn/related";
import type { LearnArticle } from "@/features/learn/types";

export const NUMEROLOGY_ARTICLES: LearnArticle[] = [
  {
    slug: "numerology",
    title: "What is numerology?",
    kicker: "Sample copy.",
    description:
      "Sample copy.",
    group: "numerology",
    related: [
      { href: "/numerology", label: "Sample copy." },
      ...NUMEROLOGY_RELATED,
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
        heading: "Two letter systems",
        paragraphs: [
          "Sample copy.",
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "life-path",
    title: "Sample copy.",
    kicker: "Numerology",
    description:
      "Sample copy.",
    group: "numerology",
    related: [
      { href: "/numerology", label: "Sample copy." },
      { href: "/learn/destiny-number", label: "Destiny number" },
      { href: "/learn/personal-year", label: "Personal Year" },
      { href: "/learn/numerology", label: "What is numerology?" },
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
    slug: "destiny-number",
    title: "Sample copy.",
    kicker: "Numerology",
    description:
      "Sample copy.",
    group: "numerology",
    related: [
      { href: "/numerology", label: "Sample copy." },
      { href: "/learn/life-path", label: "Life Path number" },
      { href: "/learn/soul-urge", label: "Soul Urge number" },
      { href: "/learn/pythagorean-vs-chaldean", label: "Pythagorean vs Chaldean" },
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
    slug: "soul-urge",
    title: "Sample copy.",
    kicker: "Numerology",
    description:
      "Sample copy.",
    group: "numerology",
    related: [
      { href: "/numerology", label: "Sample copy." },
      { href: "/learn/destiny-number", label: "Destiny number" },
      { href: "/learn/life-path", label: "Life Path number" },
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
        heading: "Vowels and consonants",
        paragraphs: [
          "Sample copy.",
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "personal-year",
    title: "Sample copy.",
    kicker: "Numerology",
    description:
      "Sample copy.",
    group: "numerology",
    related: [
      { href: "/numerology", label: "Sample copy." },
      { href: "/learn/life-path", label: "Life Path number" },
      { href: "/learn/numerology", label: "What is numerology?" },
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
    slug: "lo-shu-grid",
    title: "Sample copy.",
    kicker: "Numerology",
    description:
      "Sample copy.",
    group: "numerology",
    related: [
      { href: "/numerology", label: "Sample copy." },
      { href: "/learn/life-path", label: "Life Path number" },
      { href: "/learn/numerology", label: "What is numerology?" },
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
    slug: "pythagorean-vs-chaldean",
    title: "Sample copy.",
    kicker: "Numerology",
    description:
      "Sample copy.",
    group: "numerology",
    related: [
      { href: "/numerology", label: "Sample copy." },
      { href: "/learn/destiny-number", label: "Destiny number" },
      { href: "/learn/numerology", label: "What is numerology?" },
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
