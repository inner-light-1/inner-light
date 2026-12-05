// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export type HoroscopeCategory = "general" | "love" | "career" | "money" | "health";

export type HoroscopeSignal = {
  theme: string;
  category: HoroscopeCategory;
  strength: number;
  planets: string[];
  planetKey: string;
  house: number;
  reason: string;
  seed: string;
  interpretation: string;
};

export type LuckyNote = {
  color: string;
  number: number;
};

export type HoroscopeReading = {
  signName: string;
  date: string;
  periodLabel: string;
  frame: string;
  general: string;
  love: string;
  career: string;
  money: string;
  health: string;
  theme: string;
  advice: string;
  lucky: LuckyNote | null;
  signals: Partial<Record<HoroscopeCategory, HoroscopeSignal>>;
};
