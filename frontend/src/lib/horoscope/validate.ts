// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  HOROSCOPE_SIGN_SLUGS,
  type HouseMeta,
  type MoonHouseBank,
  type MoonHouseReadingBank,
} from "@/lib/horoscope/types";

export const BANK_MIN_WORDS = 25;
export const BANK_MAX_WORDS = 70;

const HOUSE_KEYS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
] as const;

const HOUSE_FIELDS = [
  "headline",
  "area",
  "do",
  "avoid",
  "love",
  "work",
  "money",
  "health",
] as const;

const PHASE_KEYS = [
  "new_moon",
  "waxing_crescent",
  "first_quarter",
  "waxing_gibbous",
  "full_moon",
  "waning_gibbous",
  "last_quarter",
  "waning_crescent",
] as const;

export function wordCount(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function validateMoonHouseBank(bank: unknown): string[] {
  const failures: string[] = [];
  if (!bank || typeof bank !== "object") {
    return ["moon-house-bank.json must be an object"];
  }
  const data = bank as Record<string, unknown>;
  for (const sign of HOROSCOPE_SIGN_SLUGS) {
    const houses = data[sign];
    if (!houses || typeof houses !== "object") {
      failures.push(`missing sign ${sign}`);
      continue;
    }
    const houseMap = houses as Record<string, unknown>;
    for (const house of HOUSE_KEYS) {
      const text = houseMap[house];
      if (typeof text !== "string" || !text.trim()) {
        failures.push(`${sign}/${house}: empty or missing`);
        continue;
      }
      const count = wordCount(text);
      if (count < BANK_MIN_WORDS || count > BANK_MAX_WORDS) {
        failures.push(
          `${sign}/${house}: ${count} words (need ${BANK_MIN_WORDS}-${BANK_MAX_WORDS})`,
        );
      }
    }
  }
  return failures;
}

export function validateHouseMeta(meta: unknown): string[] {
  const failures: string[] = [];
  if (!meta || typeof meta !== "object") {
    return ["house-meta.json must be an object"];
  }
  const data = meta as Partial<HouseMeta>;
  if (typeof data.disclaimer !== "string" || !data.disclaimer.trim()) {
    failures.push("disclaimer missing");
  }
  if (!data.moonMood || typeof data.moonMood !== "object") {
    failures.push("moonMood missing");
  } else {
    for (const sign of HOROSCOPE_SIGN_SLUGS) {
      const mood = (data.moonMood as Record<string, unknown>)[sign];
      if (typeof mood !== "string" || !mood.trim()) {
        failures.push(`moonMood.${sign} missing`);
      }
    }
  }
  if (!data.houses || typeof data.houses !== "object") {
    failures.push("houses missing");
  } else {
    for (const house of HOUSE_KEYS) {
      const entry = (data.houses as Record<string, unknown>)[house];
      if (!entry || typeof entry !== "object") {
        failures.push(`houses.${house} missing`);
        continue;
      }
      const row = entry as Record<string, unknown>;
      for (const field of HOUSE_FIELDS) {
        if (typeof row[field] !== "string" || !(row[field] as string).trim()) {
          failures.push(`houses.${house}.${field} missing`);
        }
      }
    }
  }
  if (!data.phases || typeof data.phases !== "object") {
    failures.push("phases missing");
  } else {
    for (const key of PHASE_KEYS) {
      const line = (data.phases as Record<string, unknown>)[key];
      if (typeof line !== "string" || !line.trim()) {
        failures.push(`phases.${key} missing`);
      }
    }
  }
  if (!data.retrograde || typeof data.retrograde !== "object") {
    failures.push("retrograde missing");
  } else {
    for (const key of ["mercury", "venus", "both"] as const) {
      const line = (data.retrograde as Record<string, unknown>)[key];
      if (typeof line !== "string" || !line.trim()) {
        failures.push(`retrograde.${key} missing`);
      }
    }
  }
  if (!data.glossary || typeof data.glossary !== "object") {
    failures.push("glossary missing");
  } else {
    for (const key of ["moonSign", "house", "phase", "retrograde"] as const) {
      const line = (data.glossary as Record<string, unknown>)[key];
      if (typeof line !== "string" || !line.trim()) {
        failures.push(`glossary.${key} missing`);
      }
    }
  }
  return failures;
}

const READING_FIELDS = [
  "p1",
  "p2",
  "love",
  "work",
  "money",
  "health",
  "do",
  "avoid",
] as const;

export function validateMoonHouseReading(bank: unknown): string[] {
  const failures: string[] = [];
  if (!bank || typeof bank !== "object") {
    return ["moon-house-reading.json must be an object"];
  }
  const data = bank as Record<string, unknown>;
  for (const sign of HOROSCOPE_SIGN_SLUGS) {
    const houses = data[sign];
    if (!houses || typeof houses !== "object") {
      failures.push(`reading: missing sign ${sign}`);
      continue;
    }
    const houseMap = houses as Record<string, unknown>;
    for (const house of HOUSE_KEYS) {
      const cell = houseMap[house];
      if (!cell || typeof cell !== "object") {
        failures.push(`reading: ${sign}/${house} missing`);
        continue;
      }
      const row = cell as Record<string, unknown>;
      for (const field of READING_FIELDS) {
        if (typeof row[field] !== "string" || !(row[field] as string).trim()) {
          failures.push(`reading: ${sign}/${house}.${field} empty`);
        }
      }
    }
  }
  return failures;
}

export function assertValidMoonHouseReading(bank: MoonHouseReadingBank): void {
  const failures = validateMoonHouseReading(bank);
  if (failures.length) {
    throw new Error(
      `Moon-house reading invalid:\n${failures.map((f) => `  - ${f}`).join("\n")}`,
    );
  }
}

export function assertValidHoroscopeData(bank: MoonHouseBank, meta: HouseMeta): void {
  const failures = [
    ...validateMoonHouseBank(bank),
    ...validateHouseMeta(meta),
  ];
  if (failures.length) {
    throw new Error(`Horoscope data invalid:\n${failures.map((f) => `  - ${f}`).join("\n")}`);
  }
}
