// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { SIGN_PROFILES } from "@/features/daily/signProfiles";
import {
  TROPICAL_SIGN_SLUGS,
  signKeyFromTropicalSlug,
  type TropicalSignSlug,
} from "@/features/daily/signSlugs";
import type { TimeFrame } from "@/features/horoscope/dates";
import {
  collectSignals,
  isHouseSignal,
  moonPlacement,
  strongestAspectByCategory,
  strongestHouseByCategory,
} from "@/features/horoscope/rules";
import { adviceLine, lineForSignal, secondLine, themeTitle } from "@/features/horoscope/prose";
import type { HoroscopeCategory, HoroscopeReading, HoroscopeSignal, LuckyNote } from "@/features/horoscope/types";
import type { PlanetaryPositions } from "@/shared/api/types";
import { SIGN_KEYS, SIGNS, type SignKey } from "@/shared/i18n/labels";

const ELEMENT_COLOR: Record<string, string> = {
  Fire: "warm gold",
  Earth: "forest green",
  Air: "sky blue",
  Water: "sea green",
};

function slugFromSignKey(key: SignKey): TropicalSignSlug | undefined {
  const index = SIGN_KEYS.indexOf(key);
  if (index < 0) return undefined;
  return TROPICAL_SIGN_SLUGS[index];
}

function interpret(signal: HoroscopeSignal, frame: TimeFrame, salt: string): HoroscopeSignal {
  return { ...signal, interpretation: lineForSignal(signal, frame, salt) };
}

function paragraph(
  signal: HoroscopeSignal | undefined,
  frame: TimeFrame,
  salt: string,
  fallback: string,
  accent?: HoroscopeSignal,
): string {
  if (!signal) return fallback;
  const first = signal.interpretation || lineForSignal(signal, frame, salt);
  const extra = secondLine(signal, frame, salt, accent);
  return extra ? `${first} ${extra}` : first;
}

function luckyFromSky(
  positions: PlanetaryPositions,
  slug: TropicalSignSlug,
  date: string,
): LuckyNote {
  const signKey = signKeyFromTropicalSlug(slug)!;
  const moon = moonPlacement(positions, signKey);
  const moonSlug = slugFromSignKey(moon.signKey) ?? slug;
  const element = SIGN_PROFILES[moonSlug].element;
  const day = Number(date.slice(8, 10)) || 1;
  return {
    color: ELEMENT_COLOR[element] ?? "warm gold",
    number: ((moon.house + day - 1) % 9) + 1,
  };
}

export function readingFromSignals(
  slug: TropicalSignSlug,
  date: string,
  frame: TimeFrame,
  periodLabel: string,
  best: Partial<Record<HoroscopeCategory, HoroscopeSignal>>,
  positions: PlanetaryPositions | null,
  accents: Partial<Record<HoroscopeCategory, HoroscopeSignal>> = {},
): HoroscopeReading {
  const signKey = signKeyFromTropicalSlug(slug)!;
  const signName = SIGNS[signKey].english;
  const salt = `${slug}|${date}|${frame}`;
  const general = best.general ? interpret(best.general, frame, salt) : undefined;
  const love = best.love ? interpret(best.love, frame, `${salt}|love`) : undefined;
  const career = best.career ? interpret(best.career, frame, `${salt}|career`) : undefined;
  const money = best.money ? interpret(best.money, frame, `${salt}|money`) : undefined;
  const health = best.health ? interpret(best.health, frame, `${salt}|health`) : undefined;
  const signals: Partial<Record<HoroscopeCategory, HoroscopeSignal>> = {};
  if (general) signals.general = general;
  if (love) signals.love = love;
  if (career) signals.career = career;
  if (money) signals.money = money;
  if (health) signals.health = health;
  return {
    signName,
    date,
    periodLabel,
    frame,
    general: paragraph(
      general,
      frame,
      salt,
      "Keep the day simple. One clear action will carry more than a crowded plan.",
      accents.general,
    ),
    love: paragraph(
      love,
      frame,
      `${salt}|love`,
      "Stay kind and specific with whoever is actually in the room.",
      accents.love,
    ),
    career: paragraph(
      career,
      frame,
      `${salt}|career`,
      "Do the next real piece of work and leave the performance for later.",
      accents.career,
    ),
    money: paragraph(
      money,
      frame,
      `${salt}|money`,
      "Count twice, spend once, and skip the purchase that only soothes a mood.",
      accents.money,
    ),
    health: paragraph(
      health,
      frame,
      `${salt}|health`,
      "Water, daylight, and a slightly earlier night will do more than a new rule.",
      accents.health,
    ),
    theme: themeTitle(general?.theme ?? "self", `${salt}|theme`),
    advice: adviceLine(`${salt}|${general?.reason ?? "none"}`, frame),
    lucky: positions ? luckyFromSky(positions, slug, date) : null,
    signals,
  };
}

export function buildDailyReading(
  slug: TropicalSignSlug,
  date: string,
  frame: TimeFrame,
  periodLabel: string,
  positions: PlanetaryPositions,
  previous?: PlanetaryPositions | null,
): HoroscopeReading {
  const signKey = signKeyFromTropicalSlug(slug)!;
  const signals = collectSignals(positions, signKey, previous);
  return readingFromSignals(
    slug,
    date,
    frame,
    periodLabel,
    strongestHouseByCategory(signals),
    positions,
    strongestAspectByCategory(signals),
  );
}

export function mergePeriodSignals(days: HoroscopeSignal[][]): Partial<Record<HoroscopeCategory, HoroscopeSignal>> {
  return mergeFiltered(days, isHouseSignal);
}

function mergeFiltered(
  days: HoroscopeSignal[][],
  allow: (signal: HoroscopeSignal) => boolean,
): Partial<Record<HoroscopeCategory, HoroscopeSignal>> {
  const scores = new Map<string, { signal: HoroscopeSignal; score: number }>();
  for (const day of days) {
    for (const signal of day) {
      if (!allow(signal)) continue;
      const key = `${signal.category}|${signal.theme}|${signal.reason.replace(/:R$/, "")}`;
      const current = scores.get(key);
      const add = signal.strength;
      if (!current) scores.set(key, { signal, score: add });
      else current.score += add;
    }
  }
  const best: Partial<Record<HoroscopeCategory, HoroscopeSignal>> = {};
  for (const entry of Array.from(scores.values())) {
    const ranked = {
      ...entry.signal,
      strength: Math.min(5, Math.round(entry.score / Math.max(1, days.length)) + 1),
    };
    const current = best[ranked.category];
    if (!current || ranked.strength > current.strength) best[ranked.category] = ranked;
  }
  return best;
}

export function buildPeriodReading(
  slug: TropicalSignSlug,
  date: string,
  frame: TimeFrame,
  periodLabel: string,
  snapshots: PlanetaryPositions[],
): HoroscopeReading {
  const signKey = signKeyFromTropicalSlug(slug)!;
  const days = snapshots.map((positions, index) =>
    collectSignals(positions, signKey, index > 0 ? snapshots[index - 1] : null),
  );
  const mid = snapshots[Math.floor(snapshots.length / 2)] ?? snapshots[0] ?? null;
  return readingFromSignals(
    slug,
    date,
    frame,
    periodLabel,
    mergeFiltered(days, isHouseSignal),
    mid,
    mergeFiltered(days, (signal) => !isHouseSignal(signal)),
  );
}
