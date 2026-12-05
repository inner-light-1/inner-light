// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  buildRulerSpot,
  formatAspectLine,
  methodLine,
  moonStrongestAspectLine,
  nextDayLine,
  phaseLineFor,
  retrogradeLinesFor,
  rulingPlanetLine,
  skyPointerLine,
  type MoonDayForecast,
} from "@/lib/horoscope/composeEngineCopy";
import { circularSeparation, degreeInSign, exactAspect } from "@/lib/horoscope/exactAspect";
import { getHouseMeta, houseMetaEntry, moonHouseReadingCell } from "@/lib/horoscope/loadBank";
import { houseFromSignAndMoon, titleCaseSign } from "@/lib/horoscope/houseMath";
import {
  PHASE_DISPLAY_NAMES,
  phaseKeyFromLongitudes,
} from "@/lib/horoscope/phaseKey";
import { firstSentences } from "@/lib/horoscope/sentences";
import type { RulerPlanetKey } from "@/lib/horoscope/signRulers";
import { signSlugFromLongitude } from "@/lib/horoscope/signSlug";
import { formatUsEasternHm, formatUtcHm } from "@/lib/horoscope/timeFormat";
import type {
  ComposedReading,
  HoroscopeSignSlug,
} from "@/lib/horoscope/types";

export type MoonSignChange = {
  intoSign: HoroscopeSignSlug;
  atUtc: string;
};

export type ComposePlanetLongitudes = Record<RulerPlanetKey, number>;
export type ComposePlanetRetrograde = Record<RulerPlanetKey, boolean>;

/** Sky snapshot for a UTC civil date at noon, plus optional Moon ingress that day. */
export type ComposeSkyInput = {
  moonSign: HoroscopeSignSlug;
  sunSign: HoroscopeSignSlug;
  sunLongitude: number;
  moonLongitude: number;
  planets: ComposePlanetLongitudes;
  retrograde: ComposePlanetRetrograde;
  mercuryRetrograde: boolean;
  venusRetrograde: boolean;
  moonSignChange: MoonSignChange | null;
};

/** Compact moon-only forecast day (no full planet table). */
export type ComposeHorizonDay = {
  date: string;
  moonSign: HoroscopeSignSlug;
  moonSignChange: MoonSignChange | null;
};

function moonChangeLineFor(change: MoonSignChange | null): string | null {
  if (!change) return null;
  const sign = titleCaseSign(change.intoSign);
  const utc = formatUtcHm(change.atUtc);
  const eastern = formatUsEasternHm(change.atUtc);
  return `The Moon moves into ${sign} at ${utc} UTC (${eastern})`;
}

function moonChangeCivilDate(change: MoonSignChange | null): string | null {
  if (!change) return null;
  return change.atUtc.slice(0, 10);
}

/**
 * Pure, deterministic daily reading from engine sky + whole-sign houses.
 * Lead copy is verbatim from moon-house-reading.json; sky math is separate.
 */
export function composeReading(
  signSlug: HoroscopeSignSlug,
  date: string,
  sky: ComposeSkyInput,
  horizon: ComposeHorizonDay[] = [],
): ComposedReading {
  const house = houseFromSignAndMoon(signSlug, sky.moonSign);
  const meta = getHouseMeta();
  const houseRow = houseMetaEntry(house);
  const cell = moonHouseReadingCell(signSlug, house);
  const phaseKey = phaseKeyFromLongitudes(sky.sunLongitude, sky.moonLongitude);
  const phaseName = PHASE_DISPLAY_NAMES[phaseKey];
  const moonDegree = degreeInSign(sky.moonLongitude);

  const rulingPlanet = buildRulerSpot(
    signSlug,
    sky.planets,
    sky.retrograde,
    signSlugFromLongitude,
  );

  const moonRulerAspect = exactAspect(sky.moonLongitude, rulingPlanet.longitude);
  const sunRulerAspect = exactAspect(sky.sunLongitude, rulingPlanet.longitude);
  const moonRulerSep = circularSeparation(sky.moonLongitude, rulingPlanet.longitude);
  const sunRulerSep = circularSeparation(sky.sunLongitude, rulingPlanet.longitude);

  const nextDays: MoonDayForecast[] = horizon.slice(0, 3).map((day) => ({
    date: day.date,
    moonSign: day.moonSign,
    house: houseFromSignAndMoon(signSlug, day.moonSign),
    moonChangesSignOn: moonChangeCivilDate(day.moonSignChange),
  }));

  const moonLabel = `Moon (${fmtDeg(moonDegree)} ${titleCaseSign(sky.moonSign)})`;
  const sunLabel = `Sun (${fmtDeg(degreeInSign(sky.sunLongitude))} ${titleCaseSign(sky.sunSign)})`;
  const rulerLabel = `${rulingPlanet.name} (${fmtDeg(rulingPlanet.degreeInSign)} ${titleCaseSign(rulingPlanet.sign)})`;
  const retroLines = retrogradeLinesFor(sky.retrograde);

  return {
    signSlug,
    date,
    house,
    moonSign: sky.moonSign,
    moonDegreeInSign: moonDegree,
    phaseKey,
    phaseName,
    paragraph: cell.p1,
    paragraph2: cell.p2,
    introFromP1: firstSentences(cell.p1, 2),
    headline: houseRow.headline,
    area: houseRow.area,
    doToday: cell.do,
    avoidToday: cell.avoid,
    love: cell.love,
    work: cell.work,
    money: cell.money,
    health: cell.health,
    moonMood: meta.moonMood[sky.moonSign],
    skyPointerLine: skyPointerLine(signSlug, house, sky.moonSign, moonDegree),
    phaseLine: phaseLineFor(phaseName, sky.moonSign),
    retroLines,
    retroLine: retroLines[0] ?? null,
    moonChangeLine: moonChangeLineFor(sky.moonSignChange),
    moonAspectLine: moonStrongestAspectLine(sky.planets, signSlugFromLongitude),
    rulingPlanet,
    rulingPlanetLine: rulingPlanetLine(rulingPlanet, signSlug),
    moonRulerAspect,
    sunRulerAspect,
    moonRulerAspectLine: formatAspectLine(moonLabel, rulerLabel, moonRulerAspect, moonRulerSep),
    sunRulerAspectLine: formatAspectLine(sunLabel, rulerLabel, sunRulerAspect, sunRulerSep),
    nextDays,
    nextDayLines: nextDays.map((day) => nextDayLine(day, signSlug)),
    methodLine: methodLine({
      signSlug,
      house,
      moonDegree,
      moonSign: sky.moonSign,
    }),
    disclaimer: meta.disclaimer,
    glossary: meta.glossary,
    mercuryRetrograde: sky.mercuryRetrograde,
    venusRetrograde: sky.venusRetrograde,
  };
}

function fmtDeg(degree: number): string {
  return `${degree.toFixed(1)}°`;
}

/** Test helper: build a full sky input with defaults for unused planets. */
export function skyFixture(partial: Partial<ComposeSkyInput> = {}): ComposeSkyInput {
  const sunLongitude = partial.sunLongitude ?? 220;
  const moonLongitude = partial.moonLongitude ?? 160;
  const planets: ComposePlanetLongitudes = {
    sun: sunLongitude,
    moon: moonLongitude,
    mercury: partial.planets?.mercury ?? 200,
    venus: partial.planets?.venus ?? 210,
    mars: partial.planets?.mars ?? 40,
    jupiter: partial.planets?.jupiter ?? 100,
    saturn: partial.planets?.saturn ?? 320,
    ...partial.planets,
  };
  const retrograde: ComposePlanetRetrograde = {
    sun: false,
    moon: false,
    mercury: partial.mercuryRetrograde ?? false,
    venus: partial.venusRetrograde ?? false,
    mars: false,
    jupiter: false,
    saturn: false,
    ...partial.retrograde,
  };
  return {
    moonSign: partial.moonSign ?? signSlugFromLongitude(moonLongitude),
    sunSign: partial.sunSign ?? signSlugFromLongitude(sunLongitude),
    sunLongitude,
    moonLongitude,
    planets,
    retrograde,
    mercuryRetrograde: retrograde.mercury,
    venusRetrograde: retrograde.venus,
    moonSignChange: partial.moonSignChange ?? null,
  };
}
