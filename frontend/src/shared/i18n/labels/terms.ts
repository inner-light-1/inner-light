// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { TermEntry } from "./types";

function term(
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

/** Concept-level Vedic terms. Gloss is plain English, not interpretive flavor text. */
export const TERMS = {
  lagna: term("लग्न", "Lagna", "Ascendant — the rising sign at birth"),
  rashi: term("राशि", "Rāśi", "Zodiac sign"),
  graha: term("ग्रह", "Graha", "Planet (including Rahu and Ketu)"),
  kundli: term("कुण्डली", "Kundli", "Vedic birth chart"),
  bhava: term("भाव", "Bhava", "House"),
  nakshatra: term("नक्षत्र", "Nakshatra", "Lunar mansion (one of 27)"),
  pada: term("पाद", "Pada", "Quarter of a nakshatra (one of four)"),
  tithi: term("तिथि", "Tithi", "Lunar day"),
  yoga: term("योग", "Yoga", "Panchang nitya yoga (one of 27 combinations)"),
  karana: term("करण", "Karana", "Half of a tithi"),
  vaara: term("वार", "Vāra", "Weekday"),
  dasha: term("दशा", "Dasha", "Planetary period"),
  mahadasha: term("महादशा", "Mahadasha", "Great planetary period"),
  antardasha: term("अन्तर्दशा", "Antardasha", "Sub-period within a mahadasha"),
  pratyantardasha: term(
    "प्रत्यन्तर्दशा",
    "Pratyantardasha",
    "Sub-sub-period within an antardasha",
  ),
  vimshottari: term("विंशोत्तरी", "Vimshottari", "120-year dasha system"),
  ayanamsha: term("अयनांश", "Ayanamsha", "Sidereal offset from the tropical zodiac"),
  choghadiya: term("चौघड़िया", "Choghadiya", "Day/night electional time windows"),
  rahu_kaal: term("राहुकाल", "Rahu Kāla", "Inauspicious weekday window ruled by Rahu"),
  yamaganda: term("यमगण्ड", "Yamaganda", "Inauspicious weekday window"),
  gulika: term("गुलिक", "Gulika", "Inauspicious weekday window"),
  abhijit_muhurta: term("अभिजित् मुहूर्त", "Abhijit Muhurta", "Midday auspicious window"),
  guna_milan: term("गुण मिलान", "Guna Milan", "Ashta Koota match from both Moon signs"),
  ashta_koota: term("अष्ट कूट", "Ashta Koota", "Eight-fold Guna Milan table"),
  varna: term("वर्ण", "Varna", "Moon-sign class in Ashta Koota"),
  vashya: term("वश्य", "Vashya", "Moon-sign grouping in Ashta Koota"),
  tara: term("तारा", "Tara", "Nakshatra-count koota"),
  yoni: term("योनि", "Yoni", "Nakshatra animal pairing in Ashta Koota"),
  graha_maitri: term("ग्रह मैत्री", "Graha Maitri", "Friendship of the two Moon-sign lords"),
  gana: term("गण", "Gana", "Deva / Manushya / Rakshasa grouping"),
  bhakoot: term("भकूट", "Bhakoot", "Moon-sign distance koota"),
  nadi: term("नाड़ी", "Nadi", "Adi / Madhya / Antya grouping"),
  mangal_dosha: term("मङ्गल दोष", "Mangal Dosha", "Mars in counted houses from Lagna, Moon, or Venus"),
} as const;

export type TermKey = keyof typeof TERMS;
