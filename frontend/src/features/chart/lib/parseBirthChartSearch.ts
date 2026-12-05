// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ChartSystem } from "@/shared/api/types";

import type { BirthFormValue } from "@/features/chart/components/BirthChartForm";

export type BirthChartDefaults = BirthFormValue & { system: ChartSystem };

export type BirthChartSearchParams = {
  name?: string;
  gender?: string;
  date?: string;
  time?: string;
  city?: string;
  country?: string;
  unknown?: string;
  system?: string;
  house?: string;
  ayanamsha?: string;
  lat?: string;
  lon?: string;
  tz?: string;
};

const SESSION_PREFIX = "inner-light-chart-form:";

function parseSystem(value: string | undefined, fallback: ChartSystem): ChartSystem {
  if (value === "western" || value === "vedic" || value === "both") return value;
  return fallback;
}

function parseHouseSystem(value: string | undefined): string {
  if (value === "P" || value === "W" || value === "K") return value;
  return "W";
}

function parseAyanamsha(value: string | undefined): BirthChartDefaults["ayanamsha"] {
  if (value === "lahiri") return value;
  return "lahiri";
}

/** True when the request URL carries any calculator query (share or legacy). */
export function hasBirthChartQuery(searchParams: BirthChartSearchParams): boolean {
  return Object.values(searchParams).some((value) => value != null && String(value).trim() !== "");
}

/** Blank form. Share links are applied in the browser so the page can stay cached. */
export function emptyBirthChartDefaults(system: ChartSystem): BirthChartDefaults {
  return parseBirthChartSearch({}, system);
}

/**
 * Parse share / legacy query into form defaults.
 * Name and gender are never taken from the URL — they stay in component state only.
 */
export function parseBirthChartSearch(
  searchParams: BirthChartSearchParams,
  fallbackSystem: ChartSystem,
): BirthChartDefaults {
  const unknownTime = searchParams.unknown === "1" || searchParams.unknown === "true";
  const lat = searchParams.lat != null && searchParams.lat !== "" ? Number(searchParams.lat) : null;
  const lon = searchParams.lon != null && searchParams.lon !== "" ? Number(searchParams.lon) : null;
  return {
    name: "",
    gender: "",
    date: searchParams.date ?? "",
    time: unknownTime ? "" : (searchParams.time ?? ""),
    unknownTime,
    city: searchParams.city ?? "",
    country: searchParams.country ?? "",
    latitude: lat != null && Number.isFinite(lat) ? lat : null,
    longitude: lon != null && Number.isFinite(lon) ? lon : null,
    houseSystem: parseHouseSystem(searchParams.house),
    ayanamsha: parseAyanamsha(searchParams.ayanamsha),
    system: parseSystem(searchParams.system, fallbackSystem),
  };
}

/**
 * Share-link query only: date, time (or unknown), city, country, house, ayanamsha.
 * Never name or gender.
 */
export function buildShareSearchParams(form: BirthFormValue): URLSearchParams {
  const params = new URLSearchParams();
  if (form.date) params.set("date", form.date);
  if (form.unknownTime) params.set("unknown", "1");
  else if (form.time) params.set("time", form.time);
  if (form.city.trim()) params.set("city", form.city.trim());
  if (form.country.trim()) params.set("country", form.country.trim());
  if (form.houseSystem) params.set("house", form.houseSystem);
  if (form.ayanamsha) params.set("ayanamsha", form.ayanamsha);
  return params;
}

export function chartFormSessionKey(pathname: string): string {
  return `${SESSION_PREFIX}${pathname}`;
}

export function saveChartFormSession(pathname: string, form: BirthFormValue): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(chartFormSessionKey(pathname), JSON.stringify(form));
  } catch {
    // quota / private mode
  }
}

export function loadChartFormSession(pathname: string): BirthFormValue | null {
  if (typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(chartFormSessionKey(pathname));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BirthFormValue>;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      name: typeof parsed.name === "string" ? parsed.name : "",
      gender:
        parsed.gender === "female" || parsed.gender === "male" || parsed.gender === "other"
          ? parsed.gender
          : "",
      date: typeof parsed.date === "string" ? parsed.date : "",
      time: typeof parsed.time === "string" ? parsed.time : "",
      unknownTime: Boolean(parsed.unknownTime),
      city: typeof parsed.city === "string" ? parsed.city : "",
      country: typeof parsed.country === "string" ? parsed.country : "",
      latitude: typeof parsed.latitude === "number" ? parsed.latitude : null,
      longitude: typeof parsed.longitude === "number" ? parsed.longitude : null,
      houseSystem: typeof parsed.houseSystem === "string" ? parsed.houseSystem : "W",
      ayanamsha: parsed.ayanamsha === "lahiri" ? "lahiri" : "lahiri",
    };
  } catch {
    return null;
  }
}
