// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

// SAMPLE MODULE: long prose strings are placeholders in the public AGPL source.
// Production overlays the original from the private content package (src-content/).
import { formatNakshatraSpan } from "@/features/learn/nakshatra/formatSpan";
import {
  NAKSHATRA_STRUCTURE,
  PADA_SPAN_DEG,
  nakshatraLabel,
} from "@/features/learn/nakshatra/structure";
import { NAKSHATRA_KEYS, PLANETS, SIGNS, type NakshatraKey } from "@/shared/i18n/labels";

/**
 * Original Inner Light prose for each Nakshatra guide.
 *
 * Each body is assembled from (1) a short deity/symbol intro, (2) a facts paragraph
 * computed from `structure.ts` (360/27 spans, Vimshottari lord, signs, padas),
 * (3) three hand-written paragraphs that re-tell the classical Moon-in-nakshatra
 * themes of Varahamihira's Brihat Jataka, chapter XVI, in Inner Light's own words,
 * (4) how Inner Light uses the Moon's nakshatra, and (5) a disclaimer.
 *
 * Nothing here quotes or closely paraphrases the 1885 English rendering by
 * N. Chidambaram Iyer; only the classical themes are used.
 */
export type NakshatraSource = {
  label: string;
  /** Absolute https URL (external) or site-relative path (internal). */
  href: string;
};

export type NakshatraClassicalCopy = {
  /** Multi-paragraph body; paragraphs are separated by a blank line (\n\n). */
  body: string;
  sources: NakshatraSource[];
};

export const NAKSHATRA_SOURCES: NakshatraSource[] = [
  {
    label:
      "Sample copy.",
    href: "https://archive.org/details/brihatjataka00varaiala",
  },
  {
    label:
      "Sample copy.",
    href: "/methodology",
  },
  {
    label: "Sample copy.",
    href: "/methodology",
  },
  {
    label: "Sample copy.",
    href: "/learn/nakshatras",
  },
  {
    label: "Sample copy.",
    href: "/learn/sidereal-vs-tropical",
  },
  {
    label: "Sample copy.",
    href: "/learn/moon-sign",
  },
];

type NakshatraSeed = {
  /** Short deity / symbol / lord line, kept from the original site copy. */
  intro: string;
  /** Three original paragraphs on the classical Moon-in-nakshatra themes. */
  themes: [string, string, string];
};

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function factsParagraph(key: NakshatraKey): string {
  const item = NAKSHATRA_STRUCTURE[key];
  const label = nakshatraLabel(key).transliteration;
  const lord = PLANETS[item.lord].english;
  const signs = joinList(item.signs.map((sign) => SIGNS[sign].english));
  const span = formatNakshatraSpan(item.startLongitude, item.endLongitude);
  const padaLine = item.padas
    .map(
      (pada) =>
        `Sample copy ${pada.number} ${formatNakshatraSpan(pada.startLongitude, pada.endLongitude)} ${SIGNS[pada.navamshaSign].english}.`,
    )
    .join("; ");
  const signPhrase =
    item.signs.length > 1
      ? `Sample copy ${signs}.`
      : `Sample copy ${signs}.`;
  return `Sample copy ${label} ${item.number} ${label} ${span} ${signPhrase} ${lord} ${PADA_SPAN_DEG.toFixed(4)} ${padaLine}.`;
}

function usageParagraph(key: NakshatraKey): string {
  const item = NAKSHATRA_STRUCTURE[key];
  const label = nakshatraLabel(key).transliteration;
  const lord = PLANETS[item.lord].english;
  const span = formatNakshatraSpan(item.startLongitude, item.endLongitude);
  return `Sample copy ${span} ${label} ${lord}.`;
}

function disclaimerParagraph(key: NakshatraKey): string {
  const label = nakshatraLabel(key).transliteration;
  return `Sample copy ${label} ${label}.`;
}

const SEEDS: Record<NakshatraKey, NakshatraSeed> = {
  ashwini: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  bharani: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  krittika: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  rohini: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  mrigashira: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  ardra: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  punarvasu: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  pushya: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  ashlesha: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  magha: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  purva_phalguni: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  uttara_phalguni: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  hasta: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  chitra: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  swati: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  vishakha: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  anuradha: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  jyeshtha: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  moola: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  purva_ashadha: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  uttara_ashadha: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  shravana: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  dhanishtha: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  shatabhisha: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  purva_bhadrapada: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  uttara_bhadrapada: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  revati: {
    intro:
      "Sample copy.",
    themes: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
};

function buildCopy(key: NakshatraKey): NakshatraClassicalCopy {
  const seed = SEEDS[key];
  const body = [
    seed.intro,
    factsParagraph(key),
    ...seed.themes,
    usageParagraph(key),
    disclaimerParagraph(key),
  ].join("\n\n");
  return { body, sources: NAKSHATRA_SOURCES };
}

export const NAKSHATRA_CLASSICAL_COPY: Record<NakshatraKey, NakshatraClassicalCopy> =
  Object.fromEntries(NAKSHATRA_KEYS.map((key) => [key, buildCopy(key)])) as Record<
    NakshatraKey,
    NakshatraClassicalCopy
  >;
