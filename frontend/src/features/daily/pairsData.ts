// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import pairsJson from "../../../data/compatibility/pairs.json";

import type { TropicalSignSlug } from "@/features/daily/signSlugs";
import { tropicalSignIndex } from "@/features/daily/signSlugs";

export type PairFacts = {
  angle: number;
  aspect: string;
  elements: string;
  modalities: string;
  rulers: string;
  houses: string;
  relationType: string;
  bhakoot: string;
  bhakootNote: string;
};

export type PairReading = {
  a: TropicalSignSlug;
  b: TropicalSignSlug;
  headline: string;
  summary: string;
  feels: string;
  works: string;
  strains: string;
  helps: string;
  facts: PairFacts;
};

const PAIRS = pairsJson as Record<string, PairReading>;

export function pairKey(a: TropicalSignSlug, b: TropicalSignSlug): string {
  const [first, second] =
    tropicalSignIndex(a) <= tropicalSignIndex(b) ? [a, b] : [b, a];
  return `${first}-${second}`;
}

export function getPairReading(param: string): PairReading | undefined {
  return PAIRS[param];
}

export function getPairReadingForSigns(
  a: TropicalSignSlug,
  b: TropicalSignSlug,
): PairReading | undefined {
  return PAIRS[pairKey(a, b)];
}

export function hasPairReading(param: string): boolean {
  const entry = PAIRS[param];
  if (!entry) return false;
  return Boolean(
    entry.headline?.trim() &&
      entry.summary?.trim() &&
      entry.feels?.trim() &&
      entry.works?.trim() &&
      entry.strains?.trim() &&
      entry.helps?.trim(),
  );
}

/**
 * On-page reading text for word-floor checks: the five prose fields, optional
 * extended sections, the facts table labels and values, and the shared closing
 * line on every pair page.
 */
export function pairProseText(
  entry: PairReading,
  extendedParts: readonly string[] = [],
): string {
  const f = entry.facts;
  return [
    entry.summary,
    entry.feels,
    ...extendedParts,
    entry.works,
    entry.strains,
    entry.helps,
    `Aspect and angle ${f.aspect} ${f.angle}`,
    `Elements ${f.elements}`,
    `Modalities ${f.modalities}`,
    `Rulers ${f.rulers}`,
    `Houses ${f.houses}`,
    `Traditional relation ${f.relationType}`,
    `Ashta Koota Bhakoot score ${f.bhakoot} ${f.bhakootNote}`,
    "Sun sign pairings are a coarse reading. Synastry compares two full birth charts.",
  ]
    .filter(Boolean)
    .join(" ");
}

export function allPairReadings(): Record<string, PairReading> {
  return PAIRS;
}

export function pairReadingCount(): number {
  return Object.keys(PAIRS).length;
}

/** Title: "{A} and {B} compatibility: {headline}" cut to maxLen at a word boundary. */
export function pairPageTitle(
  nameA: string,
  nameB: string,
  headline: string,
  maxLen = 60,
): string {
  const full = `${nameA} and ${nameB} compatibility: ${headline}`;
  if (full.length <= maxLen) return full;
  const cut = full.slice(0, maxLen);
  const at = cut.lastIndexOf(" ");
  return (at > 0 ? cut.slice(0, at) : cut).trimEnd();
}
