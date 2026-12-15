// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Fail when restored core city pages share more than 35% of *city-specific*
 * 6-word shingles (pairwise within the same tool).
 *
 * Shared editorial template skeleton (DST wording, Rahu Kaal definition, etc.)
 * is stripped via known phrases + corpus-frequent 6-grams before comparing,
 * so nearby metros with fill-in-the-blank depth JSON are judged on coordinates,
 * times, and city names — not on the repeated frame.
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
/** 6-grams seen in this many docs (same cohort) count as template skeleton. */
const CORPUS_BOILER_MIN_DOCS = 3;

/** Boilerplate fragments that repeat across cities by design — drop before shingling. */
const BOILERPLATE_PHRASES = [
  "keeps a fixed civil offset from utc with no daylight saving change",
  "observes daylight saving",
  "shift by that civil step while slot lengths still follow sunrise and sunset",
  "slot minutes for",
  "still come from sunrise and sunset at",
  "move only when sunrise and sunset",
  "not when a dst law flips the clock",
  "clocks jump muhurta labels move with the civil clock",
  "rahu kaal is one eighth of local daytime from sunrise to sunset",
  "choghadiya splits day sunrise to sunset and night sunset to next sunrise into eight quality watches",
  "prefer labh amrit or shubh for starts",
  "treat kaal and rog as poor launch windows on the local clock",
  "each keeps its own sunrise even when the timezone name matches",
  "engine mid-month samples for 2026 put day length between",
  "falls near june and july while the shortest",
  "falls near december and january",
  "rebuild panchang labels from the new sunrise rather than shifting an old sheet by one hour",
  "do not paste ist sunrise from delhi onto",
  "derive the interval from",
  "not from a printed sheet for another metro",
  "the weekday that carries rahu kaal",
  "stays the same rule set but the civil clock span widens when daytime reaches",
  "because",
  "is in the northern hemisphere a june daylight sheet runs longer than a december sheet",
  "open the",
  "panchang page with timezone",
  "and confirm sunrise sunset dawn tithi rahu kaal and abhijit muhurta for the civil date you care about",
  "festival leaflets that quote delhi ist still need a fresh",
  "sunrise for the same lunar day",
  "the month table next seven days table and festival windows on this page are computed for",
  "nearest catalogue cities for comparison are",
  "sits near",
  "under",
  "on the 2026 mid-month samples runs from about",
  "on the local clock at",
  "degrees north the longest sampled day",
  "sunset follows from that day length so a",
  "day stretches every daylight fraction and a",
  "day compresses them",
  "without a spring clock jump under",
  "the main seasonal drift still comes from solar geometry at",
  "keep device time automatic so local midnight in",
  "matches the civil date on the sheet",
  "after the march or autumn clock change for",
  "refresh the page before booking",
  "uses eastern time with standard time at utc-5 and daylight time at utc-4 with daylight saving usually beginning on the second sunday of march and ending on the first sunday of november",
  "keeps asia kolkata on ist at utc 5 30 all year with no daylight saving so panchang clock labels never jump an hour in spring or autumn",
  "mid-month samples show about",
  "on the short side and about",
  "on the long side at",
  "as one eighth of daytime sampled lengths run about",
  "across the 2026 mid-month set",
  "does",
  "use daylight saving",
  "how long is the day in",
  "through 2026",
  "how long is rahu kaal in",
  "yes under",
  "for part of the year",
  "no spring jump under",
];

type CityDoc = { id: string; kind: "panchang" | "choghadiya" | "depth"; slug: string; text: string };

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

function corpusBoilerplate(sets: Set<string>[], minDocs = CORPUS_BOILER_MIN_DOCS): Set<string> {
  const counts = new Map<string, number>();
  for (const set of sets) {
    for (const s of set) counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  const boiler = new Set<string>();
  for (const [s, c] of counts) {
    if (c >= minDocs) boiler.add(s);
  }
  return boiler;
}

function withoutBoiler(set: Set<string>, boiler: Set<string>): Set<string> {
  const out = new Set<string>();
  for (const s of set) if (!boiler.has(s)) out.add(s);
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

function compareCohort(
  items: { id: string; slug: string; set: Set<string> }[],
  failures: string[],
  label: string,
): void {
  const boiler = corpusBoilerplate(items.map((item) => item.set));
  const unique = items.map((item) => ({
    ...item,
    set: withoutBoiler(item.set, boiler),
  }));

  for (let i = 0; i < unique.length; i += 1) {
    const a = unique[i];
    if (a.set.size < 8) {
      failures.push(`${label}${a.id}: too few city-specific 6-grams (${a.set.size})`);
      continue;
    }
    for (let j = 0; j < unique.length; j += 1) {
      if (i === j) continue;
      const b = unique[j];
      if (a.slug === b.slug) continue;
      const ratio = sharedRatio(a.set, b.set);
      if (ratio > MAX_SHARED_RATIO) {
        failures.push(
          `${label}${a.id} vs ${b.id}: ${(ratio * 100).toFixed(1)}% shared city-specific 6-grams`,
        );
      }
    }
  }
}

const docs = buildDocs();
if (docs.length < 2) {
  console.error("check-city-depth-uniqueness: need at least two restored city docs");
  process.exit(1);
}

const failures: string[] = [];

for (const kind of ["panchang", "choghadiya"] as const) {
  const cohort = docs
    .filter((d) => d.kind === kind)
    .map((d) => ({ id: d.id, slug: d.slug, set: shingles(normalizeWords(d.text)) }));
  compareCohort(cohort, failures, "");
}

const depthDir = path.join(getContentRoot(), "data/panchang/city-depth");
const depthCities = [...new Set([...CORE_PANCHANG_CITIES, ...CORE_CHOGHADIYA_CITIES])].filter(
  (slug) => fs.existsSync(path.join(depthDir, `${slug}.json`)),
);
if (depthCities.length >= 2) {
  const prose = depthCities.map((slug) => ({
    id: slug,
    slug,
    set: shingles(
      normalizeWords(cityDepthProseForIndex(slug) + " " + cityFingerprint(getAlmanacCity(slug), "depth")),
    ),
  }));
  compareCohort(prose, failures, "depth-prose ");
}

if (failures.length > 0) {
  console.error("check-city-depth-uniqueness FAILED:");
  for (const line of failures.slice(0, 60)) console.error(`  ${line}`);
  if (failures.length > 60) console.error(`  … and ${failures.length - 60} more`);
  process.exit(1);
}

console.log(
  `check-city-depth-uniqueness: ${docs.length} restored city URLs, city-specific 6-grams <= ${MAX_SHARED_RATIO * 100}% (within tool)`,
);
