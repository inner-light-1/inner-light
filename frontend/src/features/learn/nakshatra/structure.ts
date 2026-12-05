// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  NAKSHATRA_KEYS,
  NAKSHATRAS,
  SIGN_KEYS,
  type NakshatraKey,
  type PlanetKey,
  type SignKey,
} from "@/shared/i18n/labels";
import { NAKSHATRA_VIMSHOTTARI_LORDS } from "@/shared/i18n/labels/nakshatras";

/** Sidereal span of one Nakshatra (360° / 27) and of one Pada (360° / 108). */
export const NAKSHATRA_SPAN_DEG = 360 / 27;
export const PADA_SPAN_DEG = 360 / 108;

export function nakshatraSlug(key: NakshatraKey): string {
  return key.replace(/_/g, "-");
}

export function nakshatraPagePath(key: NakshatraKey): string {
  return `/learn/nakshatra/${nakshatraSlug(key)}`;
}

export type NakshatraPada = {
  number: 1 | 2 | 3 | 4;
  navamshaSign: SignKey;
  startLongitude: number;
  endLongitude: number;
};

export type NakshatraStructure = {
  key: NakshatraKey;
  slug: string;
  number: number;
  lord: PlanetKey;
  startLongitude: number;
  endLongitude: number;
  signs: SignKey[];
  padas: NakshatraPada[];
};

function signsSpanned(start: number, end: number): SignKey[] {
  const startSign = Math.floor(start / 30) % 12;
  const last = Math.min(end, 360) - 1e-9;
  const wrapped = ((last % 360) + 360) % 360;
  const endSign = Math.floor(wrapped / 30) % 12;
  if (startSign === endSign) return [SIGN_KEYS[startSign]];
  return [SIGN_KEYS[startSign], SIGN_KEYS[endSign]];
}

function structureFor(key: NakshatraKey, index0: number): NakshatraStructure {
  const start = index0 * NAKSHATRA_SPAN_DEG;
  const end = start + NAKSHATRA_SPAN_DEG;
  const firstNavamsha = (index0 * 4) % 12;
  const padas: NakshatraPada[] = ([1, 2, 3, 4] as const).map((number) => ({
    number,
    navamshaSign: SIGN_KEYS[(firstNavamsha + (number - 1)) % 12],
    startLongitude: start + (number - 1) * PADA_SPAN_DEG,
    endLongitude: start + number * PADA_SPAN_DEG,
  }));
  return {
    key,
    slug: nakshatraSlug(key),
    number: index0 + 1,
    lord: NAKSHATRA_VIMSHOTTARI_LORDS[key],
    startLongitude: start,
    endLongitude: end,
    signs: signsSpanned(start, end),
    padas,
  };
}

export const NAKSHATRA_STRUCTURE: Record<NakshatraKey, NakshatraStructure> = Object.fromEntries(
  NAKSHATRA_KEYS.map((key, index) => [key, structureFor(key, index)]),
) as Record<NakshatraKey, NakshatraStructure>;

export const NAKSHATRA_PAGES = NAKSHATRA_KEYS.map((key) => NAKSHATRA_STRUCTURE[key]);

export function getNakshatraBySlug(slug: string): NakshatraStructure | undefined {
  return NAKSHATRA_PAGES.find((item) => item.slug === slug);
}

export function nakshatraLabel(key: NakshatraKey) {
  return NAKSHATRAS[key];
}
