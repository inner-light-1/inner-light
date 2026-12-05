// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { TermEntry } from "./types";
import type { PlanetKey } from "./planets";

function nakshatra(
  devanagari: string,
  transliteration: string,
  english: string,
): TermEntry {
  return {
    devanagari,
    transliteration,
    sanskritDisplay: `${devanagari} (${transliteration})`,
    english,
  };
}

/**
 * 27 nakshatras. English `english` values match inner-light-api / calc-engine
 * `NAKSHATRA_NAMES` used on kundli rows. Panchang currently emits "Mula" and
 * "Dhanishta" for two of these — see NAKSHATRA_ALIASES.
 */
export const NAKSHATRAS = {
  ashwini: nakshatra("अश्विनी", "Ashwini", "Ashwini"),
  bharani: nakshatra("भरणी", "Bharani", "Bharani"),
  krittika: nakshatra("कृत्तिका", "Krittika", "Krittika"),
  rohini: nakshatra("रोहिणी", "Rohini", "Rohini"),
  mrigashira: nakshatra("मृगशिरा", "Mrigashira", "Mrigashira"),
  ardra: nakshatra("आर्द्रा", "Ardra", "Ardra"),
  punarvasu: nakshatra("पुनर्वसु", "Punarvasu", "Punarvasu"),
  pushya: nakshatra("पुष्य", "Pushya", "Pushya"),
  ashlesha: nakshatra("आश्लेषा", "Ashlesha", "Ashlesha"),
  magha: nakshatra("मघा", "Magha", "Magha"),
  purva_phalguni: nakshatra("पूर्व फाल्गुनी", "Purva Phalguni", "Purva Phalguni"),
  uttara_phalguni: nakshatra("उत्तर फाल्गुनी", "Uttara Phalguni", "Uttara Phalguni"),
  hasta: nakshatra("हस्त", "Hasta", "Hasta"),
  chitra: nakshatra("चित्रा", "Chitra", "Chitra"),
  swati: nakshatra("स्वाती", "Swati", "Swati"),
  vishakha: nakshatra("विशाखा", "Vishakha", "Vishakha"),
  anuradha: nakshatra("अनुराधा", "Anuradha", "Anuradha"),
  jyeshtha: nakshatra("ज्येष्ठा", "Jyeshtha", "Jyeshtha"),
  moola: nakshatra("मूल", "Moola", "Moola"),
  purva_ashadha: nakshatra("पूर्वाषाढा", "Purva Ashadha", "Purva Ashadha"),
  uttara_ashadha: nakshatra("उत्तराषाढा", "Uttara Ashadha", "Uttara Ashadha"),
  shravana: nakshatra("श्रवण", "Shravana", "Shravana"),
  dhanishtha: nakshatra("धनिष्ठा", "Dhanishtha", "Dhanishtha"),
  shatabhisha: nakshatra("शतभिषा", "Shatabhisha", "Shatabhisha"),
  purva_bhadrapada: nakshatra("पूर्व भाद्रपदा", "Purva Bhadrapada", "Purva Bhadrapada"),
  uttara_bhadrapada: nakshatra("उत्तर भाद्रपदा", "Uttara Bhadrapada", "Uttara Bhadrapada"),
  revati: nakshatra("रेवती", "Revati", "Revati"),
} as const;

export type NakshatraKey = keyof typeof NAKSHATRAS;

export const NAKSHATRA_KEYS = Object.keys(NAKSHATRAS) as NakshatraKey[];

/** Panchang provider spellings that differ from kundli NAKSHATRA_NAMES. */
export const NAKSHATRA_ALIASES: Record<string, NakshatraKey> = {
  mula: "moola",
  dhanishta: "dhanishtha",
};

/** Vimshottari lords, Ashwini → Revati, same cycle as the backend. */
export const NAKSHATRA_VIMSHOTTARI_LORDS: Record<NakshatraKey, PlanetKey> = {
  ashwini: "ketu",
  bharani: "shukra",
  krittika: "surya",
  rohini: "chandra",
  mrigashira: "mangala",
  ardra: "rahu",
  punarvasu: "guru",
  pushya: "shani",
  ashlesha: "budha",
  magha: "ketu",
  purva_phalguni: "shukra",
  uttara_phalguni: "surya",
  hasta: "chandra",
  chitra: "mangala",
  swati: "rahu",
  vishakha: "guru",
  anuradha: "shani",
  jyeshtha: "budha",
  moola: "ketu",
  purva_ashadha: "shukra",
  uttara_ashadha: "surya",
  shravana: "chandra",
  dhanishtha: "mangala",
  shatabhisha: "rahu",
  purva_bhadrapada: "guru",
  uttara_bhadrapada: "shani",
  revati: "budha",
};
