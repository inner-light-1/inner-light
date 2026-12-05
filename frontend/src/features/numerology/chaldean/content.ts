// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

// SAMPLE MODULE: long prose strings are placeholders in the public AGPL source.
// Production overlays the original from the private content package (src-content/).
import type { FaqItem } from "@/lib/seo/jsonld";
import type { RelatedLink } from "@/features/content/components/RelatedLinks";

export const CHALDEAN_TITLE = "Chaldean Numerology Calculator";
export const CHALDEAN_DESCRIPTION =
  "Sample copy.";

export const CHALDEAN_EXPLAINER = `Sample copy.`;

/** Cheiro letter chart: digit → letters (9 omitted). */
/** Cheiro letter chart (matches API CHALDEAN_LETTER_VALUES / Book of Numbers). */
export const CHALDEAN_LETTER_ROWS: { digit: number; letters: string }[] = [
  { digit: 1, letters: "Sample copy." },
  { digit: 2, letters: "B, K, R" },
  { digit: 3, letters: "Sample copy." },
  { digit: 4, letters: "D, M, T" },
  { digit: 5, letters: "Sample copy." },
  { digit: 6, letters: "U, V, W" },
  { digit: 7, letters: "O, Z" },
  { digit: 8, letters: "F, P" },
];

/**
 * Compound numbers 10–52 in our own words, citing Cheiro’s traditional frame.
 * Source: Cheiro, Cheiro’s Book of Numbers (1926).
 */
export const CHALDEAN_COMPOUND_MEANINGS: { number: number; summary: string }[] = [
  { number: 10, summary: "Sample copy." },
  { number: 11, summary: "Sample copy." },
  { number: 12, summary: "Sample copy." },
  { number: 13, summary: "Sample copy." },
  { number: 14, summary: "Sample copy." },
  { number: 15, summary: "Sample copy." },
  { number: 16, summary: "Sample copy." },
  { number: 17, summary: "Sample copy." },
  { number: 18, summary: "Sample copy." },
  { number: 19, summary: "Sample copy." },
  { number: 20, summary: "Sample copy." },
  { number: 21, summary: "Sample copy." },
  { number: 22, summary: "Sample copy." },
  { number: 23, summary: "Sample copy." },
  { number: 24, summary: "Sample copy." },
  { number: 25, summary: "Sample copy." },
  { number: 26, summary: "Sample copy." },
  { number: 27, summary: "Sample copy." },
  { number: 28, summary: "Sample copy." },
  { number: 29, summary: "Sample copy." },
  { number: 30, summary: "Sample copy." },
  { number: 31, summary: "Sample copy." },
  { number: 32, summary: "Sample copy." },
  { number: 33, summary: "Sample copy." },
  { number: 34, summary: "Sample copy." },
  { number: 35, summary: "Sample copy." },
  { number: 36, summary: "Sample copy." },
  { number: 37, summary: "Sample copy." },
  { number: 38, summary: "Sample copy." },
  { number: 39, summary: "Sample copy." },
  { number: 40, summary: "Sample copy." },
  { number: 41, summary: "Sample copy." },
  { number: 42, summary: "Sample copy." },
  { number: 43, summary: "Sample copy." },
  { number: 44, summary: "Sample copy." },
  { number: 45, summary: "Sample copy." },
  { number: 46, summary: "Sample copy." },
  { number: 47, summary: "Sample copy." },
  { number: 48, summary: "Sample copy." },
  { number: 49, summary: "Sample copy." },
  { number: 50, summary: "Sample copy." },
  { number: 51, summary: "Sample copy." },
  { number: 52, summary: "Sample copy." },
];

export const CHALDEAN_FAQS: FaqItem[] = [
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
];

export const CHALDEAN_RELATED: RelatedLink[] = [
  { href: "/numerology", label: "Full numerology profile" },
  { href: "/numerology/life-path-calculator", label: "Life Path calculator" },
  { href: "/learn/pythagorean-vs-chaldean", label: "Pythagorean vs Chaldean" },
  { href: "/learn/destiny-number", label: "Destiny number" },
  { href: "/learn/soul-urge", label: "Soul Urge" },
  { href: "/learn/numerology", label: "What is numerology?" },
];
