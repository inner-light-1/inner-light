// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { englishLabel } from "@/shared/i18n/labels";

const HOUSE_ORDINALS: Record<string, string> = {
  first_house: "1st house",
  second_house: "2nd house",
  third_house: "3rd house",
  fourth_house: "4th house",
  fifth_house: "5th house",
  sixth_house: "6th house",
  seventh_house: "7th house",
  eighth_house: "8th house",
  ninth_house: "9th house",
  tenth_house: "10th house",
  eleventh_house: "11th house",
  twelfth_house: "12th house",
};

const ANGLE_POINTS: Record<string, string> = {
  asc: "Ascendant",
  ascendant: "Ascendant",
  mc: "Midheaven",
  midheaven: "Midheaven",
  dsc: "Descendant",
  descendant: "Descendant",
  ic: "Imum Coeli",
  imum_coeli: "Imum Coeli",
};

export const ASPECT_LABELS = {
  conjunction: "Conjunction",
  opposition: "Opposition",
  trine: "Trine",
  square: "Square",
  sextile: "Sextile",
} as const;

function normalizePoint(name: string): string {
  return name.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

export function isHouseOverlayPoint(name: string): boolean {
  const key = normalizePoint(name);
  if (key in HOUSE_ORDINALS || key in ANGLE_POINTS) return true;
  return key.includes("house");
}

export function aspectPointLabel(name: string): string {
  const key = normalizePoint(name);
  if (HOUSE_ORDINALS[key]) return HOUSE_ORDINALS[key];
  if (ANGLE_POINTS[key]) return ANGLE_POINTS[key];
  if (key === "true_node") return "True Node";
  const spaced = name.replace(/_/g, " ");
  const english = englishLabel("planet", spaced);
  return english === spaced ? spaced : english;
}

export function formatOrb(value: number): string {
  return `${Number(value.toFixed(2))}°`;
}
