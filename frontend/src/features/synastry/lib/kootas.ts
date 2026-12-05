// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { GunaMilanMoon, KootaName, KootaScore } from "@/shared/api/types";
import type { TermKey } from "@/shared/i18n/labels";

/** Same order as POST /api/v1/astrology/vedic/synastry/guna-milan kootas[].name. */
export const KOOTA_TERM: Record<KootaName, TermKey> = {
  varna: "varna",
  vashya: "vashya",
  tara: "tara",
  yoni: "yoni",
  graha_maitri: "graha_maitri",
  gana: "gana",
  bhakoot: "bhakoot",
  nadi: "nadi",
};

export function kootaMoonValue(koota: KootaName, moon: GunaMilanMoon): string {
  switch (koota) {
    case "varna":
      return moon.varna;
    case "vashya":
      return moon.vashya;
    case "tara":
      return moon.nakshatra;
    case "yoni":
      return moon.yoni;
    case "graha_maitri":
      return moon.rashi_lord;
    case "gana":
      return moon.gana;
    case "bhakoot":
      return moon.sign;
    case "nadi":
      return moon.nadi;
  }
}

export function formatGunaPoints(value: number): string {
  return String(value);
}

export function gunaPercent(total: number, maximum: number): number {
  if (!(maximum > 0)) return 0;
  return Math.round((total / maximum) * 100);
}

export function findKoota(kootas: KootaScore[], name: KootaName): KootaScore | undefined {
  return kootas.find((item) => item.name === name);
}

/** Educational attribute of each koota — not a pair-specific verdict. */
export const KOOTA_DIMENSION: Record<KootaName, string> = {
  varna: "Moon-sign class",
  vashya: "Mutual influence grouping",
  tara: "Nakshatra distance",
  yoni: "Nakshatra animal pairing",
  graha_maitri: "Moon-sign lords",
  gana: "Temperament grouping",
  bhakoot: "Moon-sign distance",
  nadi: "Adi / Madhya / Antya",
};

export function kootasInApiOrder(kootas: KootaScore[]): KootaScore[] {
  const order: KootaName[] = [
    "varna",
    "vashya",
    "tara",
    "yoni",
    "graha_maitri",
    "gana",
    "bhakoot",
    "nadi",
  ];
  return order
    .map((name) => kootas.find((item) => item.name === name))
    .filter((item): item is KootaScore => item != null);
}
