// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  aspectBetween,
  placementsFromPositions,
  type TransitPlacement,
} from "@/features/horoscope/placements";
import type { HoroscopeCategory, HoroscopeSignal } from "@/features/horoscope/types";
import type { PlanetaryPositions } from "@/shared/api/types";
import type { SignKey } from "@/shared/i18n/labels";

const ANGULAR = new Set([1, 4, 7, 10]);

const PLANET_CATEGORIES: Record<string, HoroscopeCategory[]> = {
  moon: ["general", "health"],
  sun: ["general", "career"],
  mercury: ["career", "general"],
  venus: ["love", "money"],
  mars: ["career", "health", "love"],
  jupiter: ["money", "general"],
  saturn: ["career", "money", "health"],
};

const HOUSE_THEME: Record<number, string> = {
  1: "self",
  2: "resources",
  3: "messages",
  4: "home",
  5: "romance",
  6: "routine",
  7: "partnership",
  8: "depth",
  9: "horizon",
  10: "ambition",
  11: "allies",
  12: "retreat",
};

function strengthFor(body: TransitPlacement, extra = 0): number {
  let score = 2 + extra;
  if (ANGULAR.has(body.house)) score += 2;
  if (body.retrograde) score += 1;
  if (body.key === "moon") score += 1;
  return Math.min(5, score);
}

function signal(
  body: TransitPlacement,
  category: HoroscopeCategory,
  extra = 0,
  extraPlanets: string[] = [],
): HoroscopeSignal {
  return {
    theme: HOUSE_THEME[body.house] ?? "self",
    category,
    strength: strengthFor(body, extra),
    planets: [body.name, ...extraPlanets],
    planetKey: body.key,
    house: body.house,
    reason: `${body.key}:${body.house}${body.retrograde ? ":R" : ""}`,
    seed: `${category}:${body.key}:${body.house}:${body.signKey}`,
    interpretation: "",
  };
}

function extraCategoryForHouse(body: TransitPlacement): HoroscopeCategory | null {
  if (body.house === 5 || body.house === 7) return "love";
  if (body.house === 2 || body.house === 8) return "money";
  if (body.house === 6 || body.house === 10) return "career";
  if (body.house === 6 || body.house === 1 || body.house === 12) return "health";
  return null;
}

function collectAspects(list: TransitPlacement[]): HoroscopeSignal[] {
  const pairs: [string, string, HoroscopeCategory, number][] = [
    ["venus", "mars", "love", 2],
    ["moon", "venus", "love", 1],
    ["moon", "saturn", "health", 2],
    ["mars", "saturn", "career", 2],
    ["sun", "jupiter", "general", 1],
    ["venus", "jupiter", "money", 1],
    ["mercury", "mars", "career", 1],
    ["moon", "mars", "health", 1],
  ];
  const byKey = new Map(list.map((item) => [item.key, item]));
  const out: HoroscopeSignal[] = [];
  for (const [a, b, category, bonus] of pairs) {
    const left = byKey.get(a as TransitPlacement["key"]);
    const right = byKey.get(b as TransitPlacement["key"]);
    if (!left || !right) continue;
    const aspect = aspectBetween(left.signKey, right.signKey);
    if (!aspect) continue;
    if (aspect === "sextile") continue;
    const hard = aspect === "square" || aspect === "opposition";
    out.push({
      theme: hard ? "friction" : aspect === "conjunction" ? "blend" : "ease",
      category,
      strength: Math.min(5, 2 + bonus + (hard ? 1 : 0)),
      planets: [left.name, right.name],
      planetKey: a,
      house: 0,
      reason: `${a}-${b}:${aspect}`,
      seed: `${category}:${aspect}:${a}:${b}:${left.house}:${right.house}`,
      interpretation: "",
    });
  }
  return out;
}

export function collectSignals(
  positions: PlanetaryPositions,
  sunSign: SignKey,
  previous?: PlanetaryPositions | null,
): HoroscopeSignal[] {
  const list = placementsFromPositions(positions, sunSign, previous);
  const signals: HoroscopeSignal[] = [];
  for (const body of list) {
    const cats = PLANET_CATEGORIES[body.key] ?? ["general"];
    for (const category of cats) {
      signals.push(signal(body, category, body.retrograde ? 1 : 0));
    }
    const extra = extraCategoryForHouse(body);
    if (extra && !cats.includes(extra)) {
      signals.push(signal(body, extra));
    }
  }
  signals.push(...collectAspects(list));
  return signals;
}

export function isHouseSignal(signal: HoroscopeSignal): boolean {
  return signal.house >= 1 && signal.house <= 12;
}

export function strongestByCategory(signals: HoroscopeSignal[]): Partial<Record<HoroscopeCategory, HoroscopeSignal>> {
  const best: Partial<Record<HoroscopeCategory, HoroscopeSignal>> = {};
  for (const item of signals) {
    const current = best[item.category];
    if (!current || item.strength > current.strength) {
      best[item.category] = item;
    } else if (current && item.strength === current.strength && item.seed > current.seed) {
      best[item.category] = item;
    }
  }
  return best;
}

export function strongestHouseByCategory(
  signals: HoroscopeSignal[],
): Partial<Record<HoroscopeCategory, HoroscopeSignal>> {
  return strongestByCategory(signals.filter(isHouseSignal));
}

export function strongestAspectByCategory(
  signals: HoroscopeSignal[],
): Partial<Record<HoroscopeCategory, HoroscopeSignal>> {
  return strongestByCategory(signals.filter((item) => !isHouseSignal(item)));
}

export function moonPlacement(
  positions: PlanetaryPositions,
  sunSign: SignKey,
): TransitPlacement {
  return placementsFromPositions(positions, sunSign).find((item) => item.key === "moon")!;
}
