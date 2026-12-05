// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import bankJson from "../../../data/horoscope/moon-house-bank.json";
import readingJson from "../../../data/horoscope/moon-house-reading.json";
import metaJson from "../../../data/horoscope/house-meta.json";

import {
  assertValidHoroscopeData,
  assertValidMoonHouseReading,
} from "@/lib/horoscope/validate";
import type {
  HouseMeta,
  HouseMetaEntry,
  HouseNumber,
  HoroscopeSignSlug,
  MoonHouseBank,
  MoonHouseReadingBank,
  MoonHouseReadingCell,
} from "@/lib/horoscope/types";

const bank = bankJson as MoonHouseBank;
const readingBank = readingJson as MoonHouseReadingBank;
const meta = metaJson as HouseMeta;

assertValidHoroscopeData(bank, meta);
assertValidMoonHouseReading(readingBank);

export function getMoonHouseBank(): MoonHouseBank {
  return bank;
}

export function getMoonHouseReadingBank(): MoonHouseReadingBank {
  return readingBank;
}

export function getHouseMeta(): HouseMeta {
  return meta;
}

/** Legacy short paragraph bank (kept on disk; daily pages use moonHouseReadingCell). */
export function bankParagraph(sign: HoroscopeSignSlug, house: HouseNumber): string {
  const text = bank[sign]?.[String(house)];
  if (!text) {
    throw new Error(`Missing bank text for ${sign} house ${house}`);
  }
  return text;
}

export function moonHouseReadingCell(
  sign: HoroscopeSignSlug,
  house: HouseNumber,
): MoonHouseReadingCell {
  const cell = readingBank[sign]?.[String(house)];
  if (!cell) {
    throw new Error(`Missing moon-house reading for ${sign} house ${house}`);
  }
  return cell;
}

export function houseMetaEntry(house: HouseNumber): HouseMetaEntry {
  const entry = meta.houses[String(house)];
  if (!entry) {
    throw new Error(`Missing house meta for house ${house}`);
  }
  return entry;
}
