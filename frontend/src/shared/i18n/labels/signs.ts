// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { AstroTone, TermEntry } from "./types";

function sign(
  devanagari: string,
  transliteration: string,
  english: string,
  glyph: string,
  color: AstroTone,
): TermEntry {
  return {
    devanagari,
    transliteration,
    sanskritDisplay: `${devanagari} (${transliteration})`,
    english,
    glyph,
    color,
  };
}

/** 12 rāśis. Canonical keys are classical transliteration, never phonetic misspellings. */
export const SIGNS = {
  mesha: sign("मेष", "Mesha", "Aries", "♈", "primary-container"),
  vrishabha: sign("वृषभ", "Vrishabha", "Taurus", "♉", "planet-mercury"),
  mithuna: sign("मिथुन", "Mithuna", "Gemini", "♊", "tertiary-fixed-dim"),
  karka: sign("कर्क", "Karka", "Cancer", "♋", "secondary-container"),
  simha: sign("सिंह", "Simha", "Leo", "♌", "tertiary"),
  kanya: sign("कन्या", "Kanya", "Virgo", "♍", "outline"),
  tula: sign("तुला", "Tula", "Libra", "♎", "primary-fixed-dim"),
  vrishchika: sign("वृश्चिक", "Vrishchika", "Scorpio", "♏", "error"),
  dhanu: sign("धनु", "Dhanu", "Sagittarius", "♐", "primary"),
  makara: sign("मकर", "Makara", "Capricorn", "♑", "secondary"),
  kumbha: sign("कुम्भ", "Kumbha", "Aquarius", "♒", "on-secondary-fixed-variant"),
  meena: sign("मीन", "Meena", "Pisces", "♓", "secondary-fixed-dim"),
} as const;

export type SignKey = keyof typeof SIGNS;

/** Vendor/calc-engine spelling that omits the 'h' in Vṛścika. */
export const SIGN_ALIASES: Record<string, SignKey> = {
  vrischika: "vrishchika",
};
