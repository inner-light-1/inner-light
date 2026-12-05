// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { cache } from "react";

import {
  festivalGuideHref,
  getFestivalGuide,
} from "@/features/guides/content/festivals2026";
import {
  FESTIVAL_DISPLAY_NAMES,
  FESTIVAL_IDS,
  observeFestivalCivilDate,
  type FestivalId,
} from "@/features/guides/lib/observeFestivalCivilDate";
import { loadCityPanchang } from "@/features/panchang/lib/fetchCityAlmanac";
import { formatCivilTimeShort } from "@/features/panchang/lib/cityYearAlmanacStats";
import { formatCivilClock } from "@/features/panchang/lib/civilTime";
import monthSamplesFile from "@/features/panchang/data/city-month-samples-2026.json";
import type { AlmanacCity } from "@/shared/config/cities";
import type { ChoghadiyaPeriod, CivilTime, PanchangResult } from "@/shared/api/types";

export type MonthDepthRow = {
  month: string;
  date: string;
  sunrise: string;
  sunset: string;
  dayLength: string;
  rahuLength: string;
};

export type WeekDepthRow = {
  date: string;
  weekday: string;
  sunrise: string;
  rahuKaal: string;
  abhijit: string;
  tithi: string;
};

/** One civil day of engine panchang + choghadiya for the 30-day forecast table. */
export type Forecast30Row = {
  date: string;
  weekday: string;
  sunrise: string;
  sunset: string;
  rahuKaal: string;
  abhijit: string;
  tithi: string;
  /** Day-session Choghadiya names in order (Amrit, Shubh, …). */
  dayChoghadiya: string;
  /** Night-session Choghadiya names in order. */
  nightChoghadiya: string;
};

export type FestivalDepthRow = {
  title: string;
  date: string;
  window: string;
  href: string;
};

export type CityDepthTables = {
  year: number;
  months: MonthDepthRow[];
  week: WeekDepthRow[];
  /** Rolling 30 civil days from today; empty when the API is unavailable (e.g. build). */
  forecast30: Forecast30Row[];
  festivals: FestivalDepthRow[];
  /** Short note on how latitude and time zone change local windows. */
  latitudeTimezoneNote: string;
};

type MonthSamplesFile = {
  year: number;
  cities: Record<string, MonthDepthRow[]>;
};

const MONTH_SAMPLES = monthSamplesFile as MonthSamplesFile;

const DEPTH_FESTIVAL_IDS: FestivalId[] = [
  "dussehra",
  "dhanteras",
  "naraka-chaturdashi",
  "diwali",
  "govardhan-puja",
  "bhai-dooj",
];

function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + days));
  return utc.toISOString().slice(0, 10);
}

function weekdayLabel(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone }).format(
    new Date(`${iso}T12:00:00Z`),
  );
}

function windowLabel(start: CivilTime, end: CivilTime): string {
  return `${formatCivilClock(start)} to ${formatCivilClock(end)}`;
}

function summarizeChoghadiya(periods: ChoghadiyaPeriod[], session: "day" | "night"): string {
  const names = periods.filter((p) => p.session === session).map((p) => p.name);
  return names.length > 0 ? names.join(" · ") : "—";
}

function guideHrefForFestival(id: FestivalId): string {
  if (id === "diwali") return "/blog/diwali-2026-lakshmi-puja-time-by-city";
  if (id === "dussehra") return "/blog/navratri-2026-dates-ghatasthapana-by-city";
  const guide = getFestivalGuide(id);
  if (guide) return festivalGuideHref(guide.slug);
  return `/guides/${id}`;
}

function festivalWindowForCity(id: FestivalId, city: AlmanacCity): FestivalDepthRow {
  const row = observeFestivalCivilDate(id, city.slug);
  const usesPradosh = id === "dhanteras" || id === "diwali" || id === "dussehra";
  const window =
    usesPradosh && row.pradoshWindow
      ? row.pradoshWindow
      : id === "naraka-chaturdashi"
        ? `Abhyang snan before sunrise; rule: ${row.rule}`
        : id === "govardhan-puja"
          ? `Pratahkala after sunrise; rule: ${row.rule}`
          : id === "bhai-dooj"
            ? `Aparahna tilak window; rule: ${row.rule}`
            : row.rule;
  return {
    title: FESTIVAL_DISPLAY_NAMES[id],
    date: row.date,
    window,
    href: guideHrefForFestival(id),
  };
}

function loadMonthRows(city: AlmanacCity): MonthDepthRow[] {
  const rows = MONTH_SAMPLES.cities[city.slug];
  if (!rows || rows.length !== 12) {
    return [];
  }
  for (const row of rows) {
    if (
      !row.sunrise ||
      !row.sunset ||
      row.sunrise === "n/a" ||
      row.sunset === "n/a" ||
      row.dayLength === "n/a" ||
      row.rahuLength === "n/a"
    ) {
      return [];
    }
  }
  return rows;
}

function latitudeTimezoneNote(city: AlmanacCity): string {
  const latAbs = Math.abs(city.latitude).toFixed(2);
  const latHem = city.latitude >= 0 ? "N" : "S";
  const lonAbs = Math.abs(city.longitude).toFixed(2);
  const lonHem = city.longitude >= 0 ? "E" : "W";
  return (
    `${city.name} is computed at ${latAbs}°${latHem}, ${lonAbs}°${lonHem} in the ` +
    `${city.timezone} time zone. Higher absolute latitude stretches or shortens the day ` +
    `length through the year, so sunrise, sunset, Rahu Kaal, and every Choghadiya watch ` +
    `shift with the season. The civil date is interpreted in this time zone; the same UTC ` +
    `instant can fall on a different local date near a zone boundary. Source: Inner Light ` +
    `panchang engine (Swiss Ephemeris longitudes; local sunrise/sunset for muhurta windows).`
  );
}

function forecastRowFromPanchang(
  city: AlmanacCity,
  date: string,
  row: PanchangResult,
): Forecast30Row {
  const choghadiya = row.choghadiya ?? [];
  return {
    date,
    weekday: weekdayLabel(date, city.timezone),
    sunrise: formatCivilTimeShort(row.sunrise),
    sunset: formatCivilTimeShort(row.sunset),
    rahuKaal: windowLabel(row.rahu_kaal.start, row.rahu_kaal.end),
    abhijit: windowLabel(row.abhijit_muhurta.start, row.abhijit_muhurta.end),
    tithi: row.tithi.name,
    dayChoghadiya: summarizeChoghadiya(choghadiya, "day"),
    nightChoghadiya: summarizeChoghadiya(choghadiya, "night"),
  };
}

async function computeCityDepthTables(city: AlmanacCity, today: string): Promise<CityDepthTables> {
  const year = MONTH_SAMPLES.year;
  const months = loadMonthRows(city);

  const forecastDates = Array.from({ length: 30 }, (_, i) => addDays(today, i));
  const settled = await Promise.all(
    forecastDates.map(async (date) => {
      try {
        const row = await loadCityPanchang(city, date, false);
        return row ? forecastRowFromPanchang(city, date, row) : null;
      } catch {
        return null;
      }
    }),
  );
  const forecast30 = settled.filter((row): row is Forecast30Row => row != null);

  const week: WeekDepthRow[] = forecast30.slice(0, 7).map((row) => ({
    date: row.date,
    weekday: row.weekday,
    sunrise: row.sunrise,
    rahuKaal: row.rahuKaal,
    abhijit: row.abhijit,
    tithi: row.tithi,
  }));

  const end = addDays(today, 90);
  const festivals = DEPTH_FESTIVAL_IDS.map((id) => festivalWindowForCity(id, city)).filter(
    (row) => row.date >= today && row.date <= end,
  );

  return {
    year,
    months,
    week,
    forecast30,
    festivals,
    latitudeTimezoneNote: latitudeTimezoneNote(city),
  };
}

export const loadCityDepthTables = cache(
  async (city: AlmanacCity, today: string): Promise<CityDepthTables | null> => {
    return computeCityDepthTables(city, today);
  },
);

export function assertNoNaMonthCells(citySlug: string): void {
  const rows = loadMonthRows({ slug: citySlug } as AlmanacCity);
  if (rows.length !== 12) {
    throw new Error(`city-month-samples-2026.json missing 12 months for ${citySlug}`);
  }
}

export { FESTIVAL_IDS };
