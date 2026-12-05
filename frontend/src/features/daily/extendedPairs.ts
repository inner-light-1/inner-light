// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import fs from "node:fs";
import path from "node:path";
import { getContentRoot } from "@/shared/lib/contentRoot";

/** Legacy three-section extended copy (Aries pack). */
export type PairExtendedLegacy = {
  kind: "legacy";
  chemistry: string;
  everyday: string;
  longTerm: string;
};

/** Five-section extended copy for quality pass. */
export type PairExtendedSections = {
  kind: "sections";
  love: string;
  communication: string;
  friendship: string;
  challenges: string;
  advice: string;
};

export type PairExtended = PairExtendedLegacy | PairExtendedSections;

const EXTENDED_DIR = path.join(getContentRoot(), "data", "compatibility", "extended");

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function parseEntry(value: unknown): PairExtended | null {
  if (!isPlainObject(value)) return null;
  const love = typeof value.love === "string" ? value.love.trim() : "";
  const communication = typeof value.communication === "string" ? value.communication.trim() : "";
  const friendship = typeof value.friendship === "string" ? value.friendship.trim() : "";
  const challenges = typeof value.challenges === "string" ? value.challenges.trim() : "";
  const advice = typeof value.advice === "string" ? value.advice.trim() : "";
  if (love && communication && friendship && challenges && advice) {
    return { kind: "sections", love, communication, friendship, challenges, advice };
  }
  const chemistry = typeof value.chemistry === "string" ? value.chemistry.trim() : "";
  const everyday = typeof value.everyday === "string" ? value.everyday.trim() : "";
  const longTerm = typeof value.longTerm === "string" ? value.longTerm.trim() : "";
  if (chemistry && everyday && longTerm) {
    return { kind: "legacy", chemistry, everyday, longTerm };
  }
  return null;
}

function loadExtendedMap(): Record<string, PairExtended> {
  const out: Record<string, PairExtended> = {};
  if (!fs.existsSync(EXTENDED_DIR)) return out;
  for (const name of fs.readdirSync(EXTENDED_DIR)) {
    if (!name.endsWith(".json")) continue;
    const raw = fs
      .readFileSync(path.join(EXTENDED_DIR, name), "utf8")
      .replace(/^\uFEFF/, "");
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      console.error(`[extendedPairs] invalid JSON in ${name}:`, error);
      continue;
    }
    if (!isPlainObject(parsed)) continue;
    for (const [slug, entry] of Object.entries(parsed)) {
      const next = parseEntry(entry);
      if (!next) {
        console.warn(`[extendedPairs] skipping incomplete entry ${slug} in ${name}`);
        continue;
      }
      out[slug] = next;
    }
  }
  return out;
}

const EXTENDED = loadExtendedMap();

export function getPairExtended(param: string): PairExtended | undefined {
  return EXTENDED[param];
}

export function allPairExtended(): Record<string, PairExtended> {
  return EXTENDED;
}

/** Flatten extended copy for word-floor checks. */
export function extendedProseParts(extended: PairExtended | null | undefined): string[] {
  if (!extended) return [];
  if (extended.kind === "sections") {
    return [
      extended.love,
      extended.communication,
      extended.friendship,
      extended.challenges,
      extended.advice,
    ];
  }
  return [extended.chemistry, extended.everyday, extended.longTerm];
}
