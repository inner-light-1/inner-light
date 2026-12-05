// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type {
  CombinedChartResult,
  DivisionalChart,
  GrahaPosition,
  KundliResult,
  NatalChartResult,
  NatalPlanet,
} from "@/shared/api/types";
import { resolveLabel, signNumber } from "@/shared/i18n/labels";

import type {
  ChartHouse,
  ChartPlanet,
} from "@/features/chart/components/ChartRenderer.types";

const ABBREV: Record<string, string> = {
  Sun: "Su",
  Moon: "Mo",
  Mars: "Ma",
  Mercury: "Me",
  Jupiter: "Ju",
  Venus: "Ve",
  Saturn: "Sa",
  Rahu: "Ra",
  Ketu: "Ke",
  Uranus: "Ur",
  Neptune: "Ne",
  Pluto: "Pl",
  "True Node": "Tn",
};

function abbrevFor(name: string): string {
  if (ABBREV[name]) return ABBREV[name];
  const entry = resolveLabel("planet", name);
  if (entry) return entry.transliteration.slice(0, 2);
  return name.slice(0, 2);
}

function fromNatal(planet: NatalPlanet): ChartPlanet {
  return {
    name: planet.name,
    abbrev: abbrevFor(planet.name),
    sign: planet.sign,
    degree: planet.degree,
    longitude: planet.longitude,
    house: planet.house,
    retrograde: planet.retrograde,
    rashiLord: planet.rashi_lord,
    nakshatraLord: planet.nakshatra_lord,
  };
}

function wholeSignHouse(lagnaSign: string, planetSign: string): number | null {
  const lagna = signNumber(lagnaSign);
  const planet = signNumber(planetSign);
  if (lagna == null || planet == null) return null;
  return ((planet - lagna + 12) % 12) + 1;
}

function fromGraha(graha: GrahaPosition): ChartPlanet {
  return {
    name: graha.name,
    abbrev: abbrevFor(graha.name),
    sign: graha.sign,
    degree: graha.degree,
    longitude: graha.longitude,
    house: graha.house,
    retrograde: graha.retrograde,
    nakshatra: graha.nakshatra,
    pada: graha.pada,
    rashiLord: graha.rashi_lord,
    nakshatraLord: graha.nakshatra_lord,
  };
}

export type MappedVedicChart = {
  lagnaSign: string | null;
  lagnaDegree: number | null;
  lagnaNakshatra: string | null;
  lagnaPada: number | null;
  planets: ChartPlanet[];
  houses: ChartHouse[];
  housesAvailable: boolean;
  note: string | null;
  backend: string;
};

export type MappedWesternChart = {
  lagnaSign: string | null;
  lagnaDegree: number | null;
  planets: ChartPlanet[];
  houses: ChartHouse[];
  housesAvailable: boolean;
  note: string | null;
  backend: string;
  ephemerisSource: string;
};

/** Sign-only Navamsha (D9). Degrees, nakshatra, and retrograde are not on the payload. */
export function mapNavamsha(d9: DivisionalChart): MappedVedicChart {
  const lagnaSign = d9.lagna?.sign ?? null;
  return {
    lagnaSign,
    lagnaDegree: null,
    lagnaNakshatra: null,
    lagnaPada: null,
    planets: d9.grahas.map((graha) => ({
      name: graha.name,
      abbrev: abbrevFor(graha.name),
      sign: graha.sign,
      degree: null,
      longitude: null,
      house: lagnaSign ? wholeSignHouse(lagnaSign, graha.sign) : null,
      retrograde: false,
      rashiLord: "",
      nakshatraLord: "",
    })),
    houses: [],
    housesAvailable: lagnaSign != null,
    note: null,
    backend: "",
  };
}

export function mapVedic(vedic: KundliResult): MappedVedicChart {
  return {
    lagnaSign: vedic.lagna?.sign ?? null,
    lagnaDegree: vedic.lagna?.degree ?? null,
    lagnaNakshatra: vedic.lagna?.nakshatra ?? null,
    lagnaPada: vedic.lagna?.pada ?? null,
    planets: vedic.grahas.map(fromGraha),
    houses: (vedic.bhavas ?? []).map((bhava) => ({
      number: bhava.house,
      sign: bhava.sign,
      longitude: bhava.cusp_longitude,
      lord: bhava.lord,
    })),
    housesAvailable: vedic.houses_available,
    note: vedic.note ?? null,
    backend: vedic.backend,
  };
}

export function mapWestern(western: NatalChartResult): MappedWesternChart {
  const first = western.houses?.cusps.find((cusp) => cusp.number === 1);
  return {
    lagnaSign: first?.sign ?? null,
    lagnaDegree: first ? first.longitude % 30 : null,
    planets: western.planets.map(fromNatal),
    houses: (western.houses?.cusps ?? []).map((cusp) => ({
      number: cusp.number,
      sign: cusp.sign,
      longitude: cusp.longitude,
    })),
    housesAvailable: western.houses_available,
    note: western.note ?? null,
    backend: western.backend,
    ephemerisSource: western.ephemeris_source,
  };
}

export function findPlanet(planets: ChartPlanet[], englishName: string): ChartPlanet | undefined {
  return planets.find((planet) => planet.name.toLowerCase() === englishName.toLowerCase());
}

export function mapChart(result: CombinedChartResult): {
  vedic: MappedVedicChart | null;
  western: MappedWesternChart | null;
} {
  return {
    vedic: result.vedic ? mapVedic(result.vedic) : null,
    western: result.western ? mapWestern(result.western) : null,
  };
}
