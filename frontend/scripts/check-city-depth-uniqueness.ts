// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Fail when more than 40% of a city page prose sentences also appear
 * verbatim on another city page (short definitions excluded).
 */
import fs from "node:fs";
import path from "node:path";

import { cityDepthProseForIndex } from "../src/features/panchang/lib/cityDepth";
import { ALMANAC_CITIES } from "../src/shared/config/cities";
import { getContentRoot } from "../src/shared/lib/contentRoot";

const MAX_SHARED_RATIO = 0.4;
/** Short definition / glossary lines may repeat across cities. */
const SHORT_DEFINITION_MAX_WORDS = 14;

function splitSentences(prose: string): string[] {
  return prose
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function wordCount(sentence: string): number {
  return sentence.split(/\s+/).filter(Boolean).length;
}

function isShortDefinition(sentence: string): boolean {
  const n = wordCount(sentence);
  if (n <= SHORT_DEFINITION_MAX_WORDS) return true;
  const lower = sentence.toLowerCase();
  return (
    lower.startsWith("rahu kaal is ") ||
    lower.startsWith("choghadiya splits ") ||
    lower.startsWith("prefer labh")
  );
}

function comparableSentences(prose: string): string[] {
  return splitSentences(prose)
    .filter((s) => !isShortDefinition(s))
    .map((s) => s.replace(/\s+/g, " ").trim());
}

const depthDir = path.join(getContentRoot(), "data/panchang/city-depth");
const cities = ALMANAC_CITIES.filter((c) => fs.existsSync(path.join(depthDir, `${c.slug}.json`)));

if (cities.length < 2) {
  console.error("check-city-depth-uniqueness: need at least two city-depth files");
  process.exit(1);
}

type CitySentences = { slug: string; sentences: string[] };
const rows: CitySentences[] = cities.map((c) => ({
  slug: c.slug,
  sentences: comparableSentences(cityDepthProseForIndex(c.slug)),
}));

const failures: string[] = [];

for (let i = 0; i < rows.length; i += 1) {
  const a = rows[i];
  if (a.sentences.length === 0) {
    failures.push(`${a.slug}: no comparable prose sentences`);
    continue;
  }
  for (let j = 0; j < rows.length; j += 1) {
    if (i === j) continue;
    const b = rows[j];
    const bSet = new Set(b.sentences);
    const shared = a.sentences.filter((s) => bSet.has(s));
    const ratio = shared.length / a.sentences.length;
    if (ratio > MAX_SHARED_RATIO) {
      failures.push(
        `${a.slug} vs ${b.slug}: ${(ratio * 100).toFixed(1)}% shared (${shared.length}/${a.sentences.length})`,
      );
    }
  }
}

if (failures.length > 0) {
  console.error("check-city-depth-uniqueness FAILED:");
  for (const line of failures.slice(0, 40)) console.error(`  ${line}`);
  if (failures.length > 40) console.error(`  … and ${failures.length - 40} more`);
  process.exit(1);
}

console.log(
  `check-city-depth-uniqueness: ${cities.length} cities, shared prose sentences <= ${MAX_SHARED_RATIO * 100}%`,
);
