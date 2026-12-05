// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { NumerologySystem } from "@/shared/api/types";

export type NumerologyNumberKey =
  | "life_path"
  | "destiny"
  | "soul_urge"
  | "personality"
  | "personal_year"
  | "personal_month"
  | "personal_day"
  | "maturity";

export type NumberCardCopy = {
  key: NumerologyNumberKey;
  label: string;
  description: string;
  accent: string;
};

const LIFE_PATH: NumberCardCopy = {
  key: "life_path",
  label: "Life path",
    description: "Digit sum of the birth date: the overall path of the life.",
  accent: "bg-primary",
};

/** Static meanings for the Pythagorean numbers the profile endpoint returns. */
export const CORE_NUMBERS: NumberCardCopy[] = [
  LIFE_PATH,
  {
    key: "destiny",
    label: "Destiny",
    description: "Digit sum of every letter in the full name: how the name is expressed.",
    accent: "bg-secondary",
  },
  {
    key: "soul_urge",
    label: "Soul urge",
    description: "Digit sum of the vowels in the name. Inner motivation.",
    accent: "bg-tertiary",
  },
  {
    key: "personality",
    label: "Personality",
    description: "Digit sum of the consonants in the name. The outer impression.",
    accent: "bg-primary-container",
  },
];

const CHALDEAN_NAME_NUMBERS: NumberCardCopy[] = [
  {
    key: "destiny",
    label: "Destiny",
    description:
      "Cheiro letter values of the full name, reduced to a single digit. 11 and 22 are not kept.",
    accent: "bg-secondary",
  },
  {
    key: "soul_urge",
    label: "Soul urge",
    description: "Cheiro letter values of the vowels, reduced to a single digit.",
    accent: "bg-tertiary",
  },
  {
    key: "personality",
    label: "Personality",
    description: "Cheiro letter values of the consonants, reduced to a single digit.",
    accent: "bg-primary-container",
  },
];

export function coreNumbersFor(system: NumerologySystem): NumberCardCopy[] {
  if (system === "chaldean") {
    return [LIFE_PATH, ...CHALDEAN_NAME_NUMBERS];
  }
  return CORE_NUMBERS;
}

export const MATURITY_NUMBER: NumberCardCopy = {
  key: "maturity",
  label: "Maturity",
  description: "Life path plus destiny, then reduced. The number of later life.",
  accent: "bg-tertiary",
};

export const KARMIC_LESSONS_COPY = {
  label: "Karmic lessons",
  description: "Digits 1–9 that never appear as Pythagorean letter values in the name.",
  empty: "None. Every digit 1–9 appears in the name.",
  accent: "bg-secondary",
} as const;

export const HIDDEN_PASSION_COPY = {
  label: "Hidden passion",
  description: "The Pythagorean letter value that occurs most often in the name. Ties are both shown.",
  empty: "None. The name has no A–Z letters.",
  accent: "bg-primary-container",
} as const;

export const CYCLE_NUMBERS: NumberCardCopy[] = [
  {
    key: "personal_year",
    label: "Personal year",
    description: "From the birth month and day plus the target year.",
    accent: "bg-secondary",
  },
  {
    key: "personal_month",
    label: "Personal month",
    description: "From the personal year and the target month.",
    accent: "bg-tertiary",
  },
  {
    key: "personal_day",
    label: "Personal day",
    description: "From the personal month and the target day.",
    accent: "bg-primary",
  },
];
