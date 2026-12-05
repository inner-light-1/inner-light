// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Shared festival civil-date lookup for guides, blog tables, city depth pages,
 * and tithi festival sentences. Dates are computed offline from the Lahiri
 * calc-engine (DrikPanchangProvider) with classical window rules.
 */

import observancesFile from "@/features/guides/content/festival-observances-2026.json";
import type { AlmanacCity } from "@/shared/config/cities";
import { getAlmanacCity } from "@/shared/config/cities";

export type FestivalId =
  | "dhanteras"
  | "naraka-chaturdashi"
  | "diwali"
  | "govardhan-puja"
  | "bhai-dooj"
  | "dussehra";

export type FestivalObservance = {
  date: string;
  rule: string;
  tithiStart: string;
  tithiEnd: string;
  sunset?: string;
  sunrise?: string;
  pradoshWindow?: string;
};

type ObservancesFile = {
  meta: {
    year: number;
    rules: Record<string, string>;
    note: string;
    /** Set only in the public sample file; missing cities borrow the fallback city's row. */
    sample?: boolean;
    sampleFallbackCity?: string;
  };
  byCity: Record<string, Partial<Record<FestivalId, FestivalObservance>>>;
  byFestival: Record<string, Record<string, FestivalObservance>>;
};

const DATA = observancesFile as ObservancesFile;

export const FESTIVAL_IDS: readonly FestivalId[] = [
  "dhanteras",
  "naraka-chaturdashi",
  "diwali",
  "govardhan-puja",
  "bhai-dooj",
  "dussehra",
] as const;

export const FESTIVAL_RULE_LABELS: Record<FestivalId, string> = {
  dhanteras: DATA.meta.rules.dhanteras,
  "naraka-chaturdashi": DATA.meta.rules["naraka-chaturdashi"],
  diwali: DATA.meta.rules.diwali,
  "govardhan-puja": DATA.meta.rules["govardhan-puja"],
  "bhai-dooj": DATA.meta.rules["bhai-dooj"],
  dussehra: DATA.meta.rules.dussehra,
};

export const FESTIVAL_DISPLAY_NAMES: Record<FestivalId, string> = {
  dhanteras: "Dhanteras",
  "naraka-chaturdashi": "Naraka Chaturdashi (Choti Diwali)",
  diwali: "Diwali Lakshmi Puja",
  "govardhan-puja": "Govardhan Puja",
  "bhai-dooj": "Bhai Dooj",
  dussehra: "Dussehra",
};

function citySlugOf(city: string | Pick<AlmanacCity, "slug">): string {
  if (typeof city === "string") {
    const trimmed = city.trim().toLowerCase();
    if (getAlmanacCity(trimmed)) return trimmed;
    // Allow display names by resolving through the catalogue.
    const match = Object.keys(DATA.byCity).find((slug) => {
      const row = getAlmanacCity(slug);
      return row && row.name.toLowerCase() === trimmed;
    });
    return match ?? trimmed;
  }
  return city.slug;
}

/**
 * Civil observance date and tithi bounds for a festival in one city.
 * `city` may be an almanac slug or AlmanacCity.
 */
export function observeFestivalCivilDate(
  festivalId: FestivalId,
  city: string | Pick<AlmanacCity, "slug">,
): FestivalObservance {
  const slug = citySlugOf(city);
  const row =
    DATA.byCity[slug]?.[festivalId] ??
    (DATA.meta.sample ? DATA.byCity[DATA.meta.sampleFallbackCity ?? "delhi"]?.[festivalId] : undefined);
  if (!row) {
    throw new Error(
      `observeFestivalCivilDate: missing ${festivalId} for city "${slug}". Regenerate festival-observances-2026.json.`,
    );
  }
  return {
    date: row.date,
    rule: row.rule,
    tithiStart: row.tithiStart,
    tithiEnd: row.tithiEnd,
    sunset: row.sunset,
    sunrise: row.sunrise,
    pradoshWindow: row.pradoshWindow,
  };
}

export function observeFestivalDate(
  festivalId: FestivalId,
  city: string | Pick<AlmanacCity, "slug">,
): string {
  return observeFestivalCivilDate(festivalId, city).date;
}

/** Cities whose local date differs from Delhi for this festival. */
export function cityDateOverridesForFestival(
  festivalId: FestivalId,
): { city: string; date: string }[] {
  const delhi = observeFestivalDate(festivalId, "delhi");
  const out: { city: string; date: string }[] = [];
  for (const slug of Object.keys(DATA.byCity)) {
    const date = DATA.byCity[slug]?.[festivalId]?.date;
    if (date && date !== delhi) out.push({ city: slug, date });
  }
  return out.sort((a, b) => a.city.localeCompare(b.city));
}

export function festivalObservanceMetaNote(): string {
  return DATA.meta.note;
}

export function hasFestivalObservance(festivalId: string, citySlug: string): boolean {
  return Boolean(DATA.byCity[citySlug]?.[festivalId as FestivalId]);
}

/** Cities named in the Diwali and Dhanteras blog tables. */
export const PUBLISHED_FESTIVAL_CITIES = [
  "delhi",
  "mumbai",
  "dubai",
  "singapore",
  "sydney",
  "london",
  "new-york",
  "chicago",
  "houston",
  "los-angeles",
  "toronto",
] as const;

export function publishedCityLabel(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/** Drop seconds the way the observance file writes Pradosh (`17:32:46` -> `17:32`). */
export function truncateCivilClock(hms: string): string {
  const [hour, minute] = hms.split(":");
  return `${hour.padStart(2, "0")}:${minute}`;
}

/** 12-hour label used in blog tables (`17:32:46` -> `5:32 pm`). */
export function formatBlogClock(hms: string): string {
  const [hourText, minute] = truncateCivilClock(hms).split(":");
  const hour24 = Number(hourText);
  const period = hour24 < 12 ? "am" : "pm";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${minute} ${period}`;
}

export function formatFestivalDay(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  const when = new Date(Date.UTC(year, month - 1, day));
  const weekday = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    timeZone: "UTC",
  }).format(when);
  const monthLabel = new Intl.DateTimeFormat("en-GB", {
    month: "short",
    timeZone: "UTC",
  }).format(when);
  return `${weekday} ${day} ${monthLabel}`;
}

/** Sunset and Pradosh end taken from the stored engine window, not re-derived. */
export function pradoshClockPair(row: FestivalObservance): { sunset: string; end: string } {
  const match = /Sunset (\d{2}:\d{2}); Pradosh to (\d{2}:\d{2})/.exec(row.pradoshWindow ?? "");
  if (!match) {
    throw new Error(`Missing Pradosh window on ${row.date}`);
  }
  return { sunset: formatBlogClock(match[1]), end: formatBlogClock(match[2]) };
}

export function dhanterasBlogRow(citySlug: string): string {
  const row = observeFestivalCivilDate("dhanteras", citySlug);
  const clocks = pradoshClockPair(row);
  return `| ${publishedCityLabel(citySlug)} | ${formatFestivalDay(row.date)} | ${clocks.sunset} | ${clocks.sunset} to ${clocks.end} |`;
}

export function diwaliFiveDayBlogRow(citySlug: string): string {
  const cells = (
    ["dhanteras", "naraka-chaturdashi", "diwali", "govardhan-puja", "bhai-dooj"] as const
  ).map((id) => formatFestivalDay(observeFestivalDate(id, citySlug)));
  return `| ${publishedCityLabel(citySlug)} | ${cells.join(" | ")} |`;
}

export function diwaliPradoshBlogRow(citySlug: string): string {
  const row = observeFestivalCivilDate("diwali", citySlug);
  const clocks = pradoshClockPair(row);
  return `| ${publishedCityLabel(citySlug)} | ${clocks.sunset} | ${clocks.sunset} to ${clocks.end} |`;
}
