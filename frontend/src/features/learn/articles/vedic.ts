// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

// SAMPLE MODULE: long prose strings are placeholders in the public AGPL source.
// Production overlays the original from the private content package (src-content/).
import { WESTERN_CHART_RELATED } from "@/features/learn/related";
import type { LearnArticle } from "@/features/learn/types";

export const VEDIC_ARTICLES: LearnArticle[] = [
  {
    slug: "kundli",
    title: "Sample copy.",
    kicker: "Vedic astrology",
    description:
      "Sample copy.",
    group: "vedic",
    related: [
      { href: "/astrology/birth-chart", label: "Sample copy." },
      { href: "/learn/lagna", label: "What is Lagna?" },
      { href: "/learn/houses", label: "The 12 houses" },
      { href: "/learn/grahas", label: "The nine Grahas" },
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
    slug: "lagna",
    title: "What is Lagna?",
    kicker: "Vedic astrology",
    description:
      "Sample copy.",
    group: "vedic",
    related: [
      { href: "/astrology/birth-chart", label: "Sample copy." },
      { href: "/learn/kundli", label: "Sample copy." },
      { href: "/learn/houses", label: "The 12 houses" },
      { href: "/learn/rising-sign", label: "Sample copy." },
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
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "moon-sign",
    title: "Sample copy.",
    kicker: "Sample copy.",
    description:
      "Sample copy.",
    group: "vedic",
    related: [
      { href: "/astrology/birth-chart", label: "Sample copy." },
      { href: "/learn/nakshatra", label: "All 27 Nakshatras" },
      { href: "/learn/nakshatras", label: "Sample copy." },
      { href: "/learn/vimshottari-dasha", label: "Vimshottari Dasha" },
      { href: "/learn/ashta-koota", label: "Ashta Koota" },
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
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "nakshatras",
    title: "The 27 Nakshatras",
    kicker: "Vedic astrology",
    description:
      "Sample copy.",
    group: "vedic",
    related: [
      { href: "/learn/nakshatra", label: "All 27 Nakshatras" },
      { href: "/astrology/birth-chart", label: "Sample copy." },
      { href: "/panchang", label: "Sample copy." },
      { href: "/learn/moon-sign", label: "Sample copy." },
      { href: "/learn/vimshottari-dasha", label: "Vimshottari Dasha" },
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
          "Sample copy.",
        ],
      },
      {
        heading: "The twenty-seven names",
        paragraphs: [
          "Sample copy.",
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "houses",
    title: "The 12 houses",
    kicker: "Sample copy.",
    description:
      "Sample copy.",
    group: "vedic",
    related: [
      { href: "/astrology/birth-chart", label: "Sample copy." },
      { href: "/learn/lagna", label: "What is Lagna?" },
      { href: "/learn/grahas", label: "The nine Grahas" },
      { href: "/learn/kundli", label: "Sample copy." },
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
        heading: "Traditional meanings",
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
    slug: "grahas",
    title: "The nine Grahas",
    kicker: "Vedic astrology",
    description:
      "Sample copy.",
    group: "vedic",
    related: [
      { href: "/astrology/birth-chart", label: "Sample copy." },
      { href: "/learn/kundli", label: "Sample copy." },
      { href: "/learn/houses", label: "The 12 houses" },
      { href: "/learn/vimshottari-dasha", label: "Vimshottari Dasha" },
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
        heading: "The nine roles",
        paragraphs: [
          "Sample copy.",
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "vimshottari-dasha",
    title: "Sample copy.",
    kicker: "Vedic astrology",
    description:
      "Sample copy.",
    group: "vedic",
    related: [
      { href: "/astrology/dasha", label: "Calculate Vimshottari Dasha" },
      { href: "/astrology/birth-chart", label: "Sample copy." },
      { href: "/learn/nakshatras", label: "The 27 Nakshatras" },
      { href: "/learn/moon-sign", label: "Sample copy." },
      { href: "/learn/grahas", label: "The nine Grahas" },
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
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "lahiri-ayanamsha",
    title: "Sample copy.",
    kicker: "Vedic astrology",
    description:
      "Sample copy.",
    group: "vedic",
    related: [
      { href: "/learn/sidereal-vs-tropical", label: "Sample copy." },
      { href: "/learn/kundli", label: "Sample copy." },
      { href: "/astrology/birth-chart", label: "Sample copy." },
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
    slug: "sidereal-vs-tropical",
    title: "Sample copy.",
    kicker: "Sample copy.",
    description:
      "Sample copy.",
    group: "vedic",
    related: [
      { href: "/learn/lahiri-ayanamsha", label: "Sample copy." },
      { href: "/learn/kundli", label: "Sample copy." },
      { href: "/learn/natal-chart", label: "Sample copy." },
      { href: "/astrology/birth-chart", label: "Calculate both charts" },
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
    slug: "manglik-dosha",
    title: "Sample copy.",
    kicker: "Vedic astrology",
    description:
      "Sample copy.",
    group: "vedic",
    related: [
      { href: "/astrology/synastry", label: "Compare two charts" },
      { href: "/learn/grahas", label: "The nine Grahas" },
      { href: "/learn/ashta-koota", label: "Ashta Koota" },
      { href: "/learn/houses", label: "The 12 houses" },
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
    slug: "ashta-koota",
    title: "Sample copy.",
    kicker: "Vedic compatibility",
    description:
      "Sample copy.",
    group: "vedic",
    related: [
      { href: "/astrology/synastry", label: "Compare two charts" },
      { href: "/learn/synastry", label: "What is synastry?" },
      { href: "/learn/moon-sign", label: "Sample copy." },
      { href: "/learn/nakshatras", label: "The 27 Nakshatras" },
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
        heading: "Beside Western synastry",
        paragraphs: [
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "how-to-read-a-vedic-chart",
    title: "Sample copy.",
    kicker: "Vedic astrology",
    description:
      "Sample copy.",
    group: "vedic",
    related: [
      { href: "/astrology/birth-chart", label: "Sample copy." },
      { href: "/learn/kundli", label: "Sample copy." },
      { href: "/learn/lagna", label: "What is Lagna?" },
      { href: "/learn/houses", label: "The 12 houses" },
      { href: "/learn/grahas", label: "The nine Grahas" },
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
        ],
      },
      {
        heading: "Bring them together",
        paragraphs: [
          "Sample copy.",
        ],
      },
    ],
  },
  {
    slug: "yogas",
    title: "Sample copy.",
    kicker: "Vedic astrology",
    description:
      "Sample copy.",
    group: "vedic",
    related: [
      { href: "/astrology/birth-chart", label: "Sample copy." },
      { href: "/learn/grahas", label: "The nine Grahas" },
      { href: "/learn/houses", label: "The 12 houses" },
      { href: "/learn/kundli", label: "Sample copy." },
      { href: "/learn/yoga", label: "Panchang Yoga" },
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
    slug: "rising-sign",
    title: "Sample copy.",
    kicker: "Western astrology",
    description:
      "Sample copy.",
    group: "western",
    related: [
      { href: "/astrology/western-natal-chart", label: "Birth Chart" },
      { href: "/astrology/ascendant-calculator", label: "Ascendant calculator" },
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
];
