// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

// SAMPLE MODULE: long prose strings are placeholders in the public AGPL source.
// Production overlays the original from the private content package (src-content/).
import { SIGN_PROFILES } from "@/features/daily/signProfiles";
import type { TropicalSignSlug } from "@/features/daily/signSlugs";
import { TROPICAL_SIGN_SLUGS, signKeyFromTropicalSlug } from "@/features/daily/signSlugs";
import { SIGNS } from "@/shared/i18n/labels";

type Element = "fire" | "earth" | "air" | "water";
type Modality = "cardinal" | "fixed" | "mutable";

function normalizeElement(raw: string): Element {
  const key = raw.trim().toLowerCase() as Element;
  if (key !== "fire" && key !== "earth" && key !== "air" && key !== "water") {
    throw new Error(`Unknown element: ${raw}`);
  }
  return key;
}

function normalizeModality(raw: string): Modality {
  const key = raw.trim().toLowerCase() as Modality;
  if (key !== "cardinal" && key !== "fixed" && key !== "mutable") {
    throw new Error(`Unknown modality: ${raw}`);
  }
  return key;
}

/** Order-independent map lookup (`fire-air` and `air-fire` both resolve). */
function pairCopy(
  map: Record<string, string>,
  a: string,
  b: string,
): string | undefined {
  return map[`${a}-${b}`] ?? map[`${b}-${a}`];
}

/** 10 unordered element combinations. */
export const ELEMENT_PAIR_COPY: Record<string, string> = {
  "fire-fire":
    "Sample copy.",
  "earth-earth":
    "Sample copy.",
  "air-air":
    "Sample copy.",
  "water-water":
    "Sample copy.",
  "fire-air":
    "Sample copy.",
  "earth-water":
    "Sample copy.",
  "fire-earth":
    "Sample copy.",
  "fire-water":
    "Sample copy.",
  "air-earth":
    "Sample copy.",
  "air-water":
    "Sample copy.",
};

/** 6 unordered modality combinations. */
export const MODALITY_PAIR_COPY: Record<string, string> = {
  "cardinal-cardinal":
    "Sample copy.",
  "fixed-fixed":
    "Sample copy.",
  "mutable-mutable":
    "Sample copy.",
  "cardinal-fixed":
    "Sample copy.",
  "cardinal-mutable":
    "Sample copy.",
  "fixed-mutable":
    "Sample copy.",
};

/** What each sign brings to a pairing. */
export const SIGN_BRINGS: Record<TropicalSignSlug, string> = {
  aries: "Sample copy.",
  taurus: "Sample copy.",
  gemini: "Sample copy.",
  cancer: "Sample copy.",
  leo: "Sample copy.",
  virgo: "Sample copy.",
  libra: "Sample copy.",
  scorpio: "Sample copy.",
  sagittarius:
    "Sample copy.",
  capricorn: "Sample copy.",
  aquarius:
    "Sample copy.",
  pisces: "Sample copy.",
};

/** English plural for “Two Xs together” (zodiac names are irregular). */
function pluralSignEnglish(english: string): string {
  switch (english) {
    case "Aries":
    case "Taurus":
    case "Pisces":
      return english;
    case "Sagittarius":
      return "Sagittariuses";
    case "Aquarius":
      return "Aquariuses";
    default:
      return `${english}s`;
  }
}

function elementOf(slug: TropicalSignSlug): Element {
  return normalizeElement(SIGN_PROFILES[slug].element);
}

function modalityOf(slug: TropicalSignSlug): Modality {
  return normalizeModality(SIGN_PROFILES[slug].modality);
}

/** Compose one pair's compatibility paragraph from element, modality, and brings. */
export function assembleCompatibilityCopy(
  a: TropicalSignSlug,
  b: TropicalSignSlug,
): string {
  const elementA = elementOf(a);
  const elementB = elementOf(b);
  const modalityA = modalityOf(a);
  const modalityB = modalityOf(b);
  const elementCopy = pairCopy(ELEMENT_PAIR_COPY, elementA, elementB);
  const modalityCopy = pairCopy(MODALITY_PAIR_COPY, modalityA, modalityB);
  if (!elementCopy || !modalityCopy) {
    throw new Error(
      `Sample copy ${a} ${b} ${elementA} ${elementB} ${modalityA} ${modalityB}.`,
    );
  }
  const keyA = signKeyFromTropicalSlug(a);
  const keyB = signKeyFromTropicalSlug(b);
  if (!keyA || !keyB) {
    throw new Error(`Sample copy ${a} ${b}.`);
  }
  const nameA = SIGNS[keyA].english;
  if (a === b) {
    // Drop "brings …" and a leading article so the mirror line reads cleanly.
    const brings = SIGN_BRINGS[a]
      .replace(/^brings\s+/, "")
      .replace(/^(an?|the)\s+/i, "");
    return `Sample copy ${elementCopy} ${modalityCopy} ${pluralSignEnglish(nameA)} ${brings}.`;
  }
  const nameB = SIGNS[keyB].english;
  return `${elementCopy} ${modalityCopy} ${nameA} ${SIGN_BRINGS[a]}, while ${nameB} ${SIGN_BRINGS[b]}.`;
}

/** Build all 78 pair keys in zodiac order (same keys as COMPATIBILITY_COPY). */
export function assembleAllCompatibilityCopy(): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < TROPICAL_SIGN_SLUGS.length; i += 1) {
    for (let j = i; j < TROPICAL_SIGN_SLUGS.length; j += 1) {
      const a = TROPICAL_SIGN_SLUGS[i];
      const b = TROPICAL_SIGN_SLUGS[j];
      out[`${a}-${b}`] = assembleCompatibilityCopy(a, b);
    }
  }
  return out;
}
