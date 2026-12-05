// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { TermEntry } from "./types";

function entry(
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
 * Names returned by GET /panchang limbs. Keys and `english` match the
 * calc-engine tables (TITHI_NAMES, YOGA_NAMES, KARANA_*, VAARA_NAMES,
 * Gauri choghadiya period names).
 */
export const TITHIS = {
  prathama: entry("प्रथमा", "Prathama", "1st lunar day"),
  dwitiya: entry("द्वितीया", "Dwitiya", "2nd lunar day"),
  tritiya: entry("तृतीया", "Tritiya", "3rd lunar day"),
  chaturthi: entry("चतुर्थी", "Chaturthi", "4th lunar day"),
  panchami: entry("पञ्चमी", "Panchami", "5th lunar day"),
  shashthi: entry("षष्ठी", "Shashthi", "6th lunar day"),
  saptami: entry("सप्तमी", "Saptami", "7th lunar day"),
  ashtami: entry("अष्टमी", "Ashtami", "8th lunar day"),
  navami: entry("नवमी", "Navami", "9th lunar day"),
  dashami: entry("दशमी", "Dashami", "10th lunar day"),
  ekadashi: entry("एकादशी", "Ekadashi", "11th lunar day"),
  dwadashi: entry("द्वादशी", "Dwadashi", "12th lunar day"),
  trayodashi: entry("त्रयोदशी", "Trayodashi", "13th lunar day"),
  chaturdashi: entry("चतुर्दशी", "Chaturdashi", "14th lunar day"),
  purnima: entry("पूर्णिमा", "Purnima", "Full-moon lunar day"),
  amavasya: entry("अमावस्या", "Amavasya", "New-moon lunar day"),
} as const;

export const YOGAS = {
  vishkambha: entry("विष्कम्भ", "Vishkambha", "Vishkambha"),
  priti: entry("प्रीति", "Priti", "Priti"),
  ayushman: entry("आयुष्मान", "Ayushman", "Ayushman"),
  saubhagya: entry("सौभाग्य", "Saubhagya", "Saubhagya"),
  shobhana: entry("शोभन", "Shobhana", "Shobhana"),
  atiganda: entry("अतिगण्ड", "Atiganda", "Atiganda"),
  sukarman: entry("सुकर्मन्", "Sukarman", "Sukarman"),
  dhriti: entry("धृति", "Dhriti", "Dhriti"),
  shula: entry("शूल", "Shula", "Shula"),
  ganda: entry("गण्ड", "Ganda", "Ganda"),
  vriddhi: entry("वृद्धि", "Vriddhi", "Vriddhi"),
  dhruva: entry("ध्रुव", "Dhruva", "Dhruva"),
  vyaghata: entry("व्याघात", "Vyaghata", "Vyaghata"),
  harshana: entry("हर्षण", "Harshana", "Harshana"),
  vajra: entry("वज्र", "Vajra", "Vajra"),
  siddhi: entry("सिद्धि", "Siddhi", "Siddhi"),
  vyatipata: entry("व्यतीपात", "Vyatipata", "Vyatipata"),
  variyan: entry("वरियान्", "Variyan", "Variyan"),
  parigha: entry("परिघ", "Parigha", "Parigha"),
  shiva: entry("शिव", "Shiva", "Shiva"),
  siddha: entry("सिद्ध", "Siddha", "Siddha"),
  sadhya: entry("साध्य", "Sadhya", "Sadhya"),
  shubha: entry("शुभ", "Shubha", "Shubha"),
  shukla: entry("शुक्ल", "Shukla", "Shukla"),
  brahma: entry("ब्रह्म", "Brahma", "Brahma"),
  indra: entry("इन्द्र", "Indra", "Indra"),
  vaidhriti: entry("वैधृति", "Vaidhriti", "Vaidhriti"),
} as const;

export const KARANAS = {
  bava: entry("बव", "Bava", "Bava"),
  balava: entry("बालव", "Balava", "Balava"),
  kaulava: entry("कौलव", "Kaulava", "Kaulava"),
  taitila: entry("तैतिल", "Taitila", "Taitila"),
  garaja: entry("गरज", "Garaja", "Garaja"),
  vanija: entry("वणिज", "Vanija", "Vanija"),
  vishti: entry("विष्टि", "Vishti", "Vishti"),
  kimstughna: entry("किंस्तुघ्न", "Kimstughna", "Kimstughna"),
  shakuni: entry("शकुनि", "Shakuni", "Shakuni"),
  chatushpada: entry("चतुष्पद", "Chatushpada", "Chatushpada"),
  naga: entry("नाग", "Naga", "Naga"),
} as const;

export const VAARAS = {
  sunday: entry("रविवार", "Ravivara", "Sunday"),
  monday: entry("सोमवार", "Somavara", "Monday"),
  tuesday: entry("मंगलवार", "Mangalavara", "Tuesday"),
  wednesday: entry("बुधवार", "Budhavara", "Wednesday"),
  thursday: entry("गुरुवार", "Guruvara", "Thursday"),
  friday: entry("शुक्रवार", "Shukravara", "Friday"),
  saturday: entry("शनिवार", "Shanivara", "Saturday"),
} as const;

export const CHOGHADIYA_PERIODS = {
  udveg: entry("उद्वेग", "Udveg", "Udveg"),
  chal: entry("चल", "Chal", "Chal"),
  labh: entry("लाभ", "Labh", "Labh"),
  amrit: entry("अमृत", "Amrit", "Amrit"),
  kaal: entry("काल", "Kaal", "Kaal"),
  shubh: entry("शुभ", "Shubh", "Shubh"),
  rog: entry("रोग", "Rog", "Rog"),
} as const;

export type TithiKey = keyof typeof TITHIS;
export type YogaKey = keyof typeof YOGAS;
export type KaranaKey = keyof typeof KARANAS;
export type VaaraKey = keyof typeof VAARAS;
export type ChoghadiyaPeriodKey = keyof typeof CHOGHADIYA_PERIODS;
