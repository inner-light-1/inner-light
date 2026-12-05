// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export type ChartStyle = "north" | "south" | "east";

export type ChartPlanet = {
  name: string;
  abbrev: string;
  sign: string;
  /** Null when the API returns a sign-only placement (e.g. Navamsha). */
  degree: number | null;
  /** Null when the API returns a sign-only placement (e.g. Navamsha). */
  longitude: number | null;
  house: number | null;
  retrograde: boolean;
  nakshatra?: string | null;
  pada?: number | null;
  rashiLord: string;
  nakshatraLord: string;
};

export type ChartHouse = {
  number: number;
  sign: string;
  longitude: number;
  lord?: string;
};

export type ChartRendererProps = {
  planets: ChartPlanet[];
  houses?: ChartHouse[];
  style: ChartStyle;
  housesAvailable: boolean;
  lagnaSign?: string | null;
  lagnaDegree?: number | null;
  system: "vedic" | "western";
  caption?: string;
};
