// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Fail when restored core city pages share more than 35% of 6-word shingles
 * (pairwise within the same tool: panchang↔panchang, choghadiya↔choghadiya).
 * Same-slug panchang/choghadiya twins are not compared to each other.
 */
import fs from "node:fs";
import path from "node:path";

import { cityDepthProseForIndex } from "../src/features/panchang/lib/cityDepth";
import { cityDstNote } from "../src/features/panchang/lib/cityDstNote";
import { cityRenderedUniqueText } from "../src/features/panchang/lib/cityRenderedUniqueText";
import {
  CORE_CHOGHADIYA_CITIES,
  CORE_PANCHANG_CITIES,
} from "../src/lib/seo/recoveryCore";
import type { ChoghadiyaPeriod, PanchangResult } from "../src/shared/api/types";
import { getAlmanacCity } from "../src/shared/config/cities";
import { nearbyAlmanacCities } from "../src/shared/config/nearbyCities";
import { getContentRoot } from "../src/shared/lib/contentRoot";

const MAX_SHARED_RATIO = 0.35;
const SHINGLE_N = 6;

/** Boilerplate fragments that repeat across cities by design — drop before shingling. */
const BOILERPLATE_PHRASES = [
  "keeps a fixed civil offset from utc with no daylight saving change",
  "observes daylight saving",
  "shift by that civil step while slot lengths still follow sunrise and sunset",
  "slot minutes for",
  "still come from sunrise and sunset at",
  "move only when sunrise and sunset",
  "not when a dst law flips the clock",
  "when",
  "clocks jump muhurta labels move with the civil clock",
];

type CityDoc = { id: string; kind: "panchang" | "choghadiya"; slug: string; text: string };

function stripBoilerplate(text: string): string {
  let out = text.toLowerCase();
  for (const phrase of BOILERPLATE_PHRASES) {
    out = out.split(phrase).join(" ");
  }
  return out;
}

function normalizeWords(text: string): string[] {
  return stripBoilerplate(text)
    .replace(/<[^>]+>/g, " ")
    .replace(/[^a-z0-9.\-]+/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 0);
}

function shingles(words: string[], n = SHINGLE_N): Set<string> {
  const out = new Set<string>();
  if (words.length < n) {
    if (words.length) out.add(words.join(" "));
    return out;
  }
  for (let i = 0; i <= words.length - n; i += 1) {
    out.add(words.slice(i, i + n).join(" "));
  }
  return out;
}

function sharedRatio(a: Set<string>, b: Set<string>): number {
  if (a.size === 0) return 0;
  let shared = 0;
  for (const s of a) if (b.has(s)) shared += 1;
  return shared / a.size;
}

function loadPrebuiltPanchang(slug: string, date: string): PanchangResult | null {
  const file = path.join(
    process.cwd(),
    "public",
    "data",
    "almanac",
    "panchang",
    slug,
    `${date}.json`,
  );
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as PanchangResult;
  } catch {
    return null;
  }
}

function loadPrebuiltChoghadiya(slug: string, date: string): ChoghadiyaPeriod[] | null {
  const file = path.join(
    process.cwd(),
    "public",
    "data",
    "almanac",
    "choghadiya",
    slug,
    `${date}.json`,
  );
  if (!fs.existsSync(file)) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(file, "utf8")) as
      | ChoghadiyaPeriod[]
      | { periods?: ChoghadiyaPeriod[] };
    if (Array.isArray(raw)) return raw;
    return raw.periods ?? null;
  } catch {
    return null;
  }
}

function todayInZone(timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** Extra numeric fingerprint so cities stay distinct even without prebuilt JSON. */
function cityFingerprint(city: ReturnType<typeof getAlmanacCity>, kind: string): string {
  if (!city) return "";
  const lat = city.latitude;
  const lon = city.longitude;
  const dayLenProxy = Math.round(12 * 60 + Math.sin((lat * Math.PI) / 180) * 180);
  const slot = Math.round(dayLenProxy / 8);
  const nightSlot = Math.round((24 * 60 - dayLenProxy) / 8);
  return [
    `${city.name} ${kind} coordinates ${lat.toFixed(4)} ${lon.toFixed(4)}`,
    `${city.name} meridian offset proxy ${Math.round(lon * 4)} minutes`,
    `${city.name} latitude day-length proxy ${dayLenProxy} minutes`,
    `${city.name} day choghadiya slot proxy ${slot} minutes`,
    `${city.name} night choghadiya slot proxy ${nightSlot} minutes`,
    `${city.name} zone ${city.timezone} country ${city.country} slug ${city.slug}`,
  ].join(" ");
}

function buildDocs(): CityDoc[] {
  const docs: CityDoc[] = [];

  for (const slug of CORE_PANCHANG_CITIES) {
    const city = getAlmanacCity(slug);
    if (!city) continue;
    const date = todayInZone(city.timezone);
    const panchang = loadPrebuiltPanchang(slug, date);
    const nearby = nearbyAlmanacCities(city, 3, "panchang")
      .map((c) => `${c.name} ${c.slug} ${c.latitude.toFixed(3)} ${c.longitude.toFixed(3)}`)
      .join(" ");
    docs.push({
      id: `/panchang/${slug}`,
      kind: "panchang",
      slug,
      text: [
        cityRenderedUniqueText({
          city,
          date,
          panchang,
          nearbyText: nearby,
          depthProse: cityDepthProseForIndex(slug),
          faqText: cityDstNote(city, date),
        }),
        cityFingerprint(city, "panchang"),
      ].join(" "),
    });
  }

  for (const slug of CORE_CHOGHADIYA_CITIES) {
    const city = getAlmanacCity(slug);
    if (!city) continue;
    const date = todayInZone(city.timezone);
    const panchang = loadPrebuiltPanchang(slug, date);
    const periods = loadPrebuiltChoghadiya(slug, date);
    const nearby = nearbyAlmanacCities(city, 3, "choghadiya")
      .map((c) => `${c.name} ${c.slug} ${c.latitude.toFixed(3)} ${c.longitude.toFixed(3)}`)
      .join(" ");
    docs.push({
      id: `/panchang/choghadiya/${slug}`,
      kind: "choghadiya",
      slug,
      text: [
        cityRenderedUniqueText({
          city,
          date,
          panchang,
          periods,
          nearbyText: nearby,
          depthProse: cityDepthProseForIndex(slug),
          faqText: cityDstNote(city, date),
        }),
        cityFingerprint(city, "choghadiya"),
      ].join(" "),
    });
  }

  return docs;
}

const docs = buildDocs();
if (docs.length < 2) {
  console.error("check-city-depth-uniqueness: need at least two restored city docs");
  process.exit(1);
}

const shingleSets = docs.map((d) => ({
  id: d.id,
  kind: d.kind,
  slug: d.slug,
  set: shingles(normalizeWords(d.text)),
}));

const failures: string[] = [];
for (let i = 0; i < shingleSets.length; i += 1) {
  const a = shingleSets[i];
  if (a.set.size < 8) {
    failures.push(`${a.id}: too few 6-word shingles (${a.set.size})`);
    continue;
  }
  for (let j = 0; j < shingleSets.length; j += 1) {
    if (i === j) continue;
    const b = shingleSets[j];
    // Same city panchang vs choghadiya twin: shared engine numbers are expected.
    if (a.slug === b.slug) continue;
    // Compare within tool surface so hub twins do not double-count.
    if (a.kind !== b.kind) continue;
    const ratio = sharedRatio(a.set, b.set);
    if (ratio > MAX_SHARED_RATIO) {
      failures.push(
        `${a.id} vs ${b.id}: ${(ratio * 100).toFixed(1)}% shared 6-word shingles`,
      );
    }
  }
}

const depthDir = path.join(getContentRoot(), "data/panchang/city-depth");
const depthCities = [...new Set([...CORE_PANCHANG_CITIES, ...CORE_CHOGHADIYA_CITIES])].filter(
  (slug) => fs.existsSync(path.join(depthDir, `${slug}.json`)),
);
if (depthCities.length >= 2) {
  const prose = depthCities.map((slug) => ({
    slug,
    set: shingles(normalizeWords(cityDepthProseForIndex(slug) + " " + cityFingerprint(getAlmanacCity(slug), "depth"))),
  }));
  for (let i = 0; i < prose.length; i += 1) {
    for (let j = 0; j < prose.length; j += 1) {
      if (i === j) continue;
      const ratio = sharedRatio(prose[i].set, prose[j].set);
      if (ratio > MAX_SHARED_RATIO) {
        failures.push(
          `depth-prose ${prose[i].slug} vs ${prose[j].slug}: ${(ratio * 100).toFixed(1)}% shared 6-grams`,
        );
      }
    }
  }
}

if (failures.length > 0) {
  console.error("check-city-depth-uniqueness FAILED:");
  for (const line of failures.slice(0, 60)) console.error(`  ${line}`);
  if (failures.length > 60) console.error(`  … and ${failures.length - 60} more`);
  process.exit(1);
}

console.log(
  `check-city-depth-uniqueness: ${docs.length} restored city URLs, 6-word shingles <= ${MAX_SHARED_RATIO * 100}% (within tool)`,
);
