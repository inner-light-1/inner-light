// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { NAKSHATRA_ALIASES, NAKSHATRAS, type NakshatraKey } from "./nakshatras";
import {
  CHOGHADIYA_PERIODS,
  KARANAS,
  TITHIS,
  VAARAS,
  YOGAS,
  type ChoghadiyaPeriodKey,
  type KaranaKey,
  type TithiKey,
  type VaaraKey,
  type YogaKey,
} from "./panchang";
import { PLANETS, type PlanetKey } from "./planets";
import { SIGN_ALIASES, SIGNS, type SignKey } from "./signs";
import { TERMS, type TermKey } from "./terms";
import type { AstroTone, LabelKind, TermEntry } from "./types";

export type { AstroTone, LabelKind, TermEntry } from "./types";
export { NAKSHATRAS, NAKSHATRA_KEYS, type NakshatraKey } from "./nakshatras";
export { PLANETS, type PlanetKey } from "./planets";
export { SIGNS, type SignKey } from "./signs";
export {
  CHOGHADIYA_PERIODS,
  KARANAS,
  TITHIS,
  VAARAS,
  YOGAS,
  type ChoghadiyaPeriodKey,
  type KaranaKey,
  type TithiKey,
  type VaaraKey,
  type YogaKey,
} from "./panchang";
export { TERMS, type TermKey } from "./terms";

export const SIGN_KEYS = Object.keys(SIGNS) as SignKey[];

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function indexTable<K extends string>(
  table: Record<K, TermEntry>,
  aliases: Record<string, K> = {},
): Map<string, K> {
  const index = new Map<string, K>();
  for (const key of Object.keys(table) as K[]) {
    const entry = table[key];
    index.set(normalize(key), key);
    index.set(normalize(entry.transliteration), key);
    index.set(normalize(entry.english), key);
    index.set(normalize(entry.devanagari), key);
  }
  for (const [alias, key] of Object.entries(aliases)) {
    index.set(normalize(alias), key);
  }
  return index;
}

const SIGN_INDEX = indexTable(SIGNS, SIGN_ALIASES);
const NAKSHATRA_INDEX = indexTable(NAKSHATRAS, NAKSHATRA_ALIASES);
const PLANET_INDEX = indexTable(PLANETS);
const TERM_INDEX = indexTable(TERMS);
const TITHI_INDEX = indexTable(TITHIS);
const YOGA_INDEX = indexTable(YOGAS);
const KARANA_INDEX = indexTable(KARANAS);
const VAARA_INDEX = indexTable(VAARAS);
const CHOGHADIYA_INDEX = indexTable(CHOGHADIYA_PERIODS);

export function resolveLabel(kind: "sign", value: string): TermEntry | undefined;
export function resolveLabel(kind: "nakshatra", value: string): TermEntry | undefined;
export function resolveLabel(kind: "planet", value: string): TermEntry | undefined;
export function resolveLabel(kind: "term", value: string): TermEntry | undefined;
export function resolveLabel(kind: "tithi", value: string): TermEntry | undefined;
export function resolveLabel(kind: "yoga", value: string): TermEntry | undefined;
export function resolveLabel(kind: "karana", value: string): TermEntry | undefined;
export function resolveLabel(kind: "vaara", value: string): TermEntry | undefined;
export function resolveLabel(kind: "choghadiya", value: string): TermEntry | undefined;
export function resolveLabel(kind: LabelKind, value: string): TermEntry | undefined;
export function resolveLabel(kind: LabelKind, value: string): TermEntry | undefined {
  const needle = normalize(value);
  if (!needle) return undefined;
  switch (kind) {
    case "sign": {
      const key = SIGN_INDEX.get(needle) as SignKey | undefined;
      return key ? SIGNS[key] : undefined;
    }
    case "nakshatra": {
      const key = NAKSHATRA_INDEX.get(needle) as NakshatraKey | undefined;
      return key ? NAKSHATRAS[key] : undefined;
    }
    case "planet": {
      const key = PLANET_INDEX.get(needle) as PlanetKey | undefined;
      return key ? PLANETS[key] : undefined;
    }
    case "term": {
      const key = TERM_INDEX.get(needle) as TermKey | undefined;
      return key ? TERMS[key] : undefined;
    }
    case "tithi": {
      const key = TITHI_INDEX.get(needle) as TithiKey | undefined;
      return key ? TITHIS[key] : undefined;
    }
    case "yoga": {
      const key = YOGA_INDEX.get(needle) as YogaKey | undefined;
      return key ? YOGAS[key] : undefined;
    }
    case "karana": {
      const key = KARANA_INDEX.get(needle) as KaranaKey | undefined;
      return key ? KARANAS[key] : undefined;
    }
    case "vaara": {
      const key = VAARA_INDEX.get(needle) as VaaraKey | undefined;
      return key ? VAARAS[key] : undefined;
    }
    case "choghadiya": {
      const key = CHOGHADIYA_INDEX.get(needle) as ChoghadiyaPeriodKey | undefined;
      return key ? CHOGHADIYA_PERIODS[key] : undefined;
    }
    default:
      return undefined;
  }
}

export function resolveSignKey(value: string): SignKey | undefined {
  return SIGN_INDEX.get(normalize(value));
}

export function resolveNakshatraKey(value: string): NakshatraKey | undefined {
  return NAKSHATRA_INDEX.get(normalize(value));
}

/** 1 = Mesha/Aries … 12 = Meena/Pisces. */
export function signNumber(value: string): number | undefined {
  const key = resolveSignKey(value);
  if (!key) return undefined;
  return SIGN_KEYS.indexOf(key) + 1;
}

export function englishLabel(kind: LabelKind, value: string): string {
  return resolveLabel(kind, value)?.english ?? value;
}

export function planetGlyph(value: string): string | undefined {
  return resolveLabel("planet", value)?.glyph;
}

export function signGlyph(value: string): string | undefined {
  return resolveLabel("sign", value)?.glyph;
}

export function astroTone(kind: "planet" | "sign", value: string): AstroTone | undefined {
  return resolveLabel(kind, value)?.color;
}

const ENGLISH_SIGN_ABBREV: Record<SignKey, string> = {
  mesha: "Ari",
  vrishabha: "Tau",
  mithuna: "Gem",
  karka: "Can",
  simha: "Leo",
  kanya: "Vir",
  tula: "Lib",
  vrishchika: "Sco",
  dhanu: "Sag",
  makara: "Cap",
  kumbha: "Aqu",
  meena: "Pis",
};

/** Short label for chart cells. Vedic uses transliteration; Western uses English abbrev. */
export function signChartLabel(value: string, script: "vedic" | "western"): string {
  const key = resolveSignKey(value);
  if (!key) return value;
  if (script === "western") return ENGLISH_SIGN_ABBREV[key];
  return SIGNS[key].transliteration;
}
