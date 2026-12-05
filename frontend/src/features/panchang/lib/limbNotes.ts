// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { englishLabel } from "@/shared/i18n/labels";

function keyOf(name: string): string {
  return name.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

const TITHI_NOTES: Record<string, string> = {
  prathama:
    "Prathama (Pratipada) is the first lunar day of a fortnight, just after new or full Moon. It is associated with beginnings.",
  pratipada:
    "Prathama (Pratipada) is the first lunar day of a fortnight, just after new or full Moon. It is associated with beginnings.",
  dwitiya:
    "Dwitiya is the second lunar day. The Moon has moved 12–24° from the Sun (or from opposition, in the waning fortnight).",
  tritiya:
    "Tritiya is the third lunar day, still close to the start of the fortnight and often used for small auspicious beginnings.",
  chaturthi: "Chaturthi is the fourth lunar day.",
  panchami:
    "Panchami is the fifth lunar day, midway through the first half of the fortnight.",
  shashthi: "Shashthi is the sixth lunar day.",
  saptami:
    "Saptami is the seventh lunar day, approaching the brighter or darker middle of the fortnight.",
  ashtami: "Ashtami is the eighth lunar day, the midpoint of a fortnight.",
  navami: "Navami is the ninth lunar day.",
  dashami: "Dashami is the tenth lunar day.",
  ekadashi:
    "Ekadashi is the eleventh lunar day, widely kept as a fasting and Vishnu-related observance in both fortnights.",
  dwadashi:
    "Dwadashi is the twelfth lunar day, often the day when an Ekadashi fast is broken (parana).",
  trayodashi: "Trayodashi is the thirteenth lunar day.",
  chaturdashi:
    "Chaturdashi is the fourteenth lunar day, immediately before full or new Moon.",
  purnima:
    "Purnima is the full-Moon lunar day, when Sun and Moon stand opposite.",
  amavasya:
    "Amavasya is the new-Moon lunar day, when Sun and Moon occupy the same region of the sky. It closes the dark fortnight.",
};

const NAKSHATRA_NOTES: Record<string, string> = {
  ashwini: "Ashwini is the first Nakshatra, associated with healing, swiftness, and the Ashvin twins.",
  bharani: "Bharani is associated with bearing, restraint, and the deity Yama.",
  krittika: "Krittika, the Pleiades, is associated with fire, cutting, and the nurturing heat of Agni.",
  rohini: "Rohini is associated with growth, beauty, and fertility; the Moon is exalted here.",
  mrigashira: "Mrigashira is associated with seeking, curiosity, and the searching deer.",
  ardra: "Ardra is associated with storm, intensity, and Rudra — a sharp, cleansing mansion.",
  punarvasu: "Punarvasu is associated with return, restoration, and Aditi.",
  pushya: "Pushya is one of the more nourishing Nakshatras, associated with the deity Brihaspati.",
  ashlesha: "Ashlesha is associated with wrapping, insight, and the nagas — a penetrating lunar mansion.",
  magha: "Magha is associated with ancestors, throne, and inherited dignity.",
  purva_phalguni: "Purva Phalguni is associated with enjoyment, union, and creative rest.",
  uttara_phalguni: "Uttara Phalguni is associated with patronage, contracts, and lasting alliance.",
  hasta: "Hasta is associated with the skilled hand, craft, and clever making.",
  chitra: "Chitra is associated with pattern, brilliance, and Tvashtar the artisan.",
  swati: "Swati is associated with independence, movement, and Vayu.",
  vishakha: "Vishakha is associated with forked purpose, ambition, and Indra-Agni.",
  anuradha: "Anuradha is associated with friendship, devotion, and Mitra.",
  jyeshtha: "Jyeshtha is associated with seniority, protection, and Indra.",
  moola: "Moola is associated with roots, investigation, and Nirriti — going to the base of things.",
  mula: "Moola is associated with roots, investigation, and Nirriti — going to the base of things.",
  purva_ashadha: "Purva Ashadha is associated with invigoration and the purifying waters of Apas.",
  uttara_ashadha: "Uttara Ashadha is associated with lasting victory and the Vishvedevas.",
  shravana: "Shravana is associated with listening, learning, and Vishnu.",
  dhanishtha: "Dhanishtha is associated with rhythm, drums, and the Vasus.",
  dhanishta: "Dhanishtha is associated with rhythm, drums, and the Vasus.",
  shatabhisha: "Shatabhisha is associated with healing veils, solitude, and Varuna.",
  purva_bhadrapada: "Purva Bhadrapada is associated with fervor, austerity, and Aja Ekapada.",
  uttara_bhadrapada: "Uttara Bhadrapada is associated with depth, rain, and Ahir Budhnya.",
  revati: "Revati is the last Nakshatra, associated with nourishment, safe passage, and Pushan.",
};

const YOGA_NOTES: Record<string, string> = {
  siddhi: "Siddhi Yoga is supportive for accomplishment.",
  shubha: "Shubha Yoga is auspicious for ordinary beginnings.",
  brahma: "Brahma Yoga is one of the more favorable nitya yogas.",
  vyatipata: "Vyatipata is a demanding yoga, avoided for new auspicious work.",
  vaidhriti: "Vaidhriti is a demanding yoga at the end of the 27-fold list.",
};

const KARANA_NOTES: Record<string, string> = {
  vishti:
    "Vishti (Bhadra) is a poor Karana for beginning auspicious work.",
  bava: "Bava is a movable Karana, the first of the seven that rotate through most of the month.",
  kimstughna: "Kimstughna is one of the four fixed Karanas, appearing once in the lunar month.",
};

export function tithiNote(name: string): string {
  const named = englishLabel("tithi", name);
  return (
    TITHI_NOTES[keyOf(name)] ??
    `${named} is the lunar day in force at sunrise: a 12° step in the angle between Moon and Sun.`
  );
}

export function nakshatraNote(name: string): string {
  const named = englishLabel("nakshatra", name);
  return (
    NAKSHATRA_NOTES[keyOf(name)] ??
    `${named} is the lunar mansion currently occupied by the Moon among the 27 Nakshatras.`
  );
}

export function yogaNote(name: string): string {
  const named = englishLabel("yoga", name);
  return (
    YOGA_NOTES[keyOf(name)] ??
    `${named} is todays nitya yoga, from the sum of the Sun and Moon longitudes among 27 named parts.`
  );
}

export function karanaNote(name: string): string {
  const named = englishLabel("karana", name);
  return (
    KARANA_NOTES[keyOf(name)] ??
    `${named} is the Karana in force at sunrise: half of the current Tithi.`
  );
}
