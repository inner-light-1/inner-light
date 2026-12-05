// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Build-time check: moon-house-bank has all 12 signs x 12 houses with 25-70 words,
 * house-meta has the required fields, and month-meta covers houses 1-12.
 */
import fs from "node:fs";
import path from "node:path";

import {
  validateHouseMeta,
  validateMoonHouseBank,
  validateMoonHouseReading,
} from "../src/lib/horoscope/validate";

const ROOT = process.cwd();
const bankPath = path.join(ROOT, "data", "horoscope", "moon-house-bank.json");
const readingPath = path.join(ROOT, "data", "horoscope", "moon-house-reading.json");
const metaPath = path.join(ROOT, "data", "horoscope", "house-meta.json");
const monthMetaPath = path.join(ROOT, "data", "horoscope", "month-meta.json");
const HOUSES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"] as const;

function readJson(filePath: string): unknown {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing ${path.relative(ROOT, filePath)}`);
  }
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as unknown;
}

const bank = readJson(bankPath);
const reading = readJson(readingPath);
const meta = readJson(metaPath);
const failures = [
  ...validateMoonHouseBank(bank),
  ...validateMoonHouseReading(reading),
  ...validateHouseMeta(meta),
];

const monthMeta = readJson(monthMetaPath) as {
  sunHouse?: Record<string, { headline?: string; text?: string }>;
  newMoonHouse?: Record<string, string>;
  fullMoonHouse?: Record<string, string>;
};
for (const house of HOUSES) {
  const sun = monthMeta.sunHouse?.[house];
  if (!sun?.headline?.trim() || !sun?.text?.trim()) {
    failures.push(`month-meta sunHouse.${house}`);
  }
  if (!monthMeta.newMoonHouse?.[house]?.trim()) {
    failures.push(`month-meta newMoonHouse.${house}`);
  }
  if (!monthMeta.fullMoonHouse?.[house]?.trim()) {
    failures.push(`month-meta fullMoonHouse.${house}`);
  }
}

if (failures.length) {
  console.error(
    `Horoscope bank check failed:\n${failures.map((f) => `  - ${f}`).join("\n")}`,
  );
  process.exit(1);
}

console.log(
  "Horoscope bank: 12x12 short bank, 144 reading cells, house-meta, and month-meta validated.",
);
