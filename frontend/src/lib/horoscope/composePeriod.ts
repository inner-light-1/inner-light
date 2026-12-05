// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { getHouseMeta } from "@/lib/horoscope/loadBank";
import {
  fullMoonHouseLine,
  newMoonHouseLine,
  sunHouseMeta,
} from "@/lib/horoscope/loadMonthMeta";
import { houseFromSignAndMoon, titleCaseSign } from "@/lib/horoscope/houseMath";
import { formatUsEasternHm, formatUtcHm } from "@/lib/horoscope/timeFormat";
import type { ComposeSkyInput } from "@/lib/horoscope/compose";
import { composeReading } from "@/lib/horoscope/compose";
import type {
  ComposedReading,
  HoroscopeSignSlug,
  HouseNumber,
} from "@/lib/horoscope/types";
import type { SkyEvent } from "@/features/sky/lib/skyEvents";
import { isHoroscopeSignSlug } from "@/lib/horoscope/signSlug";

export type WeeklyDayRow = {
  date: string;
  moonSign: HoroscopeSignSlug;
  headline: string;
  paragraph: string;
};

export type WeeklyFocus = {
  house: HouseNumber;
  headline: string;
  area: string;
  love: string;
  work: string;
  money: string;
  health: string;
  doToday: string;
  avoidToday: string;
};

export type ComposedWeekly = {
  signSlug: HoroscopeSignSlug;
  weekLabel: string;
  weekDates: string[];
  intro: string;
  days: WeeklyDayRow[];
  focus: WeeklyFocus;
  retroLine: string | null;
  themeHeadline: string;
};

export type SunHouseBlock = {
  house: HouseNumber;
  headline: string;
  text: string;
  fromDate?: string;
};

export type MoonKeyDate = {
  kind: "new_moon" | "full_moon";
  atUtc: string;
  utcLabel: string;
  easternLabel: string;
  line: string;
};

export type PlanetStationRow = {
  id: string;
  title: string;
  atUtc: string;
  utcLabel: string;
  easternLabel: string;
  retroLine: string;
  href?: string;
};

export type ComposedMonthly = {
  signSlug: HoroscopeSignSlug;
  monthLabel: string;
  monthKey: string;
  sunBlocks: SunHouseBlock[];
  keyDates: MoonKeyDate[];
  stations: PlanetStationRow[];
  themeHeadline: string;
};

function phaseLineFor(reading: ComposedReading): string {
  const phase = reading.phaseLine.trim() || reading.phaseName;
  return `${phase} Moon in house ${reading.house}.`;
}

function majorityMoonHouse(readings: ComposedReading[]): HouseNumber {
  const counts = new Map<HouseNumber, number>();
  for (const reading of readings) {
    counts.set(reading.house, (counts.get(reading.house) ?? 0) + 1);
  }
  let best: HouseNumber = readings[0]?.house ?? 1;
  let bestCount = -1;
  counts.forEach((count, house) => {
    if (count > bestCount) {
      best = house;
      bestCount = count;
    }
  });
  return best;
}

function retroLineFromFlags(mercury: boolean, venus: boolean): string | null {
  const meta = getHouseMeta();
  if (mercury && venus) return meta.retrograde.both;
  if (mercury) return meta.retrograde.mercury;
  if (venus) return meta.retrograde.venus;
  return null;
}

/** Pure weekly reading from seven daily compose results (Mon-Sun). */
export function composeWeeklyReading(
  signSlug: HoroscopeSignSlug,
  weekDates: string[],
  weekLabel: string,
  dailyReadings: ComposedReading[],
): ComposedWeekly {
  if (dailyReadings.length === 0) {
    throw new Error("composeWeeklyReading needs at least one daily reading");
  }
  const first = dailyReadings[0];
  const last = dailyReadings[dailyReadings.length - 1];
  const firstPhase = phaseLineFor(first);
  const lastPhase = phaseLineFor(last);
  const intro = firstPhase === lastPhase ? firstPhase : `${firstPhase} ${lastPhase}`;
  const focusHouse = majorityMoonHouse(dailyReadings);
  const houseRow = getHouseMeta().houses[String(focusHouse)];
  if (!houseRow) throw new Error(`Missing house meta ${focusHouse}`);

  const mercury = dailyReadings.some((row) => row.mercuryRetrograde);
  const venus = dailyReadings.some((row) => row.venusRetrograde);
  const dayFields = [
    "paragraph",
    "paragraph2",
    "love",
    "work",
    "money",
    "health",
    "doToday",
  ] as const;

  return {
    signSlug,
    weekLabel,
    weekDates,
    intro,
    days: dailyReadings.map((row, index) => {
      const field = dayFields[index] ?? "paragraph";
      return {
        date: row.date,
        moonSign: row.moonSign,
        headline: row.headline,
        paragraph: `${row[field]} ${row.rulingPlanetLine}`,
      };
    }),
    focus: {
      house: focusHouse,
      headline: houseRow.headline,
      area: houseRow.area,
      love: houseRow.love,
      work: houseRow.work,
      money: houseRow.money,
      health: houseRow.health,
      doToday: houseRow.do,
      avoidToday: houseRow.avoid,
    },
    retroLine: retroLineFromFlags(mercury, venus),
    themeHeadline: houseRow.headline,
  };
}

function eventMonthKey(iso: string): string {
  return iso.slice(0, 7);
}

function parseBodySign(event: SkyEvent): HoroscopeSignSlug | null {
  if (event.bodySign && isHoroscopeSignSlug(event.bodySign)) return event.bodySign;
  return null;
}

function isNewMoonEvent(event: SkyEvent): boolean {
  return event.kind === "moon" && /new moon/i.test(event.title);
}

function isFullMoonEvent(event: SkyEvent): boolean {
  return event.kind === "moon" && /full moon/i.test(event.title);
}

function isSunIngressEvent(event: SkyEvent): boolean {
  return event.kind === "other" && /sun enters/i.test(event.title);
}

function isPlanetStationEvent(event: SkyEvent): boolean {
  if (event.kind !== "retrograde") return false;
  const title = event.title.toLowerCase();
  if (title.includes("pre-shadow") || title.includes("post-shadow")) return false;
  if (title.includes("back into")) return false;
  return title.includes("mercury") || title.includes("venus");
}

function stationRetroLine(event: SkyEvent): string {
  const meta = getHouseMeta();
  const title = event.title.toLowerCase();
  if (title.includes("mercury") && title.includes("venus")) return meta.retrograde.both;
  if (title.includes("venus")) return meta.retrograde.venus;
  return meta.retrograde.mercury;
}

/**
 * Pure monthly reading from month-meta + sky-events rows for the month.
 * startSunSign is the tropical Sun sign at the first of the month (noon).
 */
export function composeMonthlyReading(
  signSlug: HoroscopeSignSlug,
  monthKey: string,
  monthLabel: string,
  startSunSign: HoroscopeSignSlug,
  events: SkyEvent[],
): ComposedMonthly {
  const monthEvents = events.filter((event) => eventMonthKey(event.startsAt) === monthKey);
  const startHouse = houseFromSignAndMoon(signSlug, startSunSign);
  const sunBlocks: SunHouseBlock[] = [
    {
      house: startHouse,
      ...sunHouseMeta(startHouse),
    },
  ];

  for (const event of monthEvents.filter(isSunIngressEvent)) {
    const into = parseBodySign(event);
    if (!into) continue;
    const house = houseFromSignAndMoon(signSlug, into);
    sunBlocks.push({
      house,
      ...sunHouseMeta(house),
      fromDate: event.startsAt.slice(0, 10),
    });
  }

  const keyDates: MoonKeyDate[] = [];
  for (const event of monthEvents) {
    const moonSign = parseBodySign(event);
    if (!moonSign) continue;
    const house = houseFromSignAndMoon(signSlug, moonSign);
    if (isNewMoonEvent(event)) {
      keyDates.push({
        kind: "new_moon",
        atUtc: event.startsAt,
        utcLabel: `${formatUtcHm(event.startsAt)} UTC`,
        easternLabel: formatUsEasternHm(event.startsAt),
        line: newMoonHouseLine(house),
      });
    } else if (isFullMoonEvent(event)) {
      keyDates.push({
        kind: "full_moon",
        atUtc: event.startsAt,
        utcLabel: `${formatUtcHm(event.startsAt)} UTC`,
        easternLabel: formatUsEasternHm(event.startsAt),
        line: fullMoonHouseLine(house),
      });
    }
  }

  const stations: PlanetStationRow[] = monthEvents.filter(isPlanetStationEvent).map((event) => ({
    id: event.id,
    title: event.title,
    atUtc: event.startsAt,
    utcLabel: `${formatUtcHm(event.startsAt)} UTC`,
    easternLabel: formatUsEasternHm(event.startsAt),
    retroLine: stationRetroLine(event),
    href: event.href,
  }));

  return {
    signSlug,
    monthLabel,
    monthKey,
    sunBlocks,
    keyDates,
    stations,
    themeHeadline: sunBlocks[0]?.headline ?? "This month",
  };
}

/** Helper for tests: compose one day then weekly. */
export function composeWeeklyFromSkies(
  signSlug: HoroscopeSignSlug,
  weekDates: string[],
  weekLabel: string,
  skies: ComposeSkyInput[],
): ComposedWeekly {
  const daily = weekDates.map((date, index) => composeReading(signSlug, date, skies[index]!));
  return composeWeeklyReading(signSlug, weekDates, weekLabel, daily);
}

export function monthIntroSentences(monthly: ComposedMonthly): string[] {
  return monthly.sunBlocks.map((block) => `${block.headline}. ${block.text}`);
}

export { titleCaseSign };
