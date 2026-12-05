// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import monthMetaJson from "../../../data/horoscope/month-meta.json";

import type { HouseNumber } from "@/lib/horoscope/types";

export type SunHouseMeta = {
  headline: string;
  text: string;
};

export type MonthMeta = {
  sunHouse: Record<string, SunHouseMeta>;
  newMoonHouse: Record<string, string>;
  fullMoonHouse: Record<string, string>;
};

const HOUSES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"] as const;

const meta = monthMetaJson as MonthMeta;

export function getMonthMeta(): MonthMeta {
  return meta;
}

export function assertMonthMetaComplete(data: MonthMeta = meta): void {
  const failures: string[] = [];
  for (const section of ["sunHouse", "newMoonHouse", "fullMoonHouse"] as const) {
    for (const house of HOUSES) {
      const value = data[section][house];
      if (section === "sunHouse") {
        const row = value as SunHouseMeta | undefined;
        if (!row?.headline?.trim() || !row?.text?.trim()) {
          failures.push(`${section}.${house}`);
        }
      } else if (typeof value !== "string" || !value.trim()) {
        failures.push(`${section}.${house}`);
      }
    }
  }
  if (failures.length) {
    throw new Error(`month-meta incomplete: ${failures.join(", ")}`);
  }
}

assertMonthMetaComplete();

export function sunHouseMeta(house: HouseNumber): SunHouseMeta {
  const row = meta.sunHouse[String(house)];
  if (!row) throw new Error(`Missing sunHouse ${house}`);
  return row;
}

export function newMoonHouseLine(house: HouseNumber): string {
  const line = meta.newMoonHouse[String(house)];
  if (!line) throw new Error(`Missing newMoonHouse ${house}`);
  return line;
}

export function fullMoonHouseLine(house: HouseNumber): string {
  const line = meta.fullMoonHouse[String(house)];
  if (!line) throw new Error(`Missing fullMoonHouse ${house}`);
  return line;
}
