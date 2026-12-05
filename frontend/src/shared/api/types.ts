// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export type ChartSystem = "western" | "vedic" | "both";

export type PlaceInput =
  | { city: string; country: string; latitude?: never; longitude?: never }
  | { latitude: number; longitude: number; city?: never; country?: never };

export type ChartRequest = {
  birth_date: string;
  birth_time?: string | null;
  birth_time_unknown?: boolean;
  place: PlaceInput;
  house_system?: string;
  system: ChartSystem;
};

export type BirthEventRequest = Omit<ChartRequest, "system">;

export type MajorAspect = "conjunction" | "opposition" | "trine" | "square" | "sextile";

export type NatalPlanet = {
  name: string;
  sign: string;
  degree: number;
  longitude: number;
  house: number | null;
  retrograde: boolean;
  rashi_lord: string;
  nakshatra_lord: string;
};

export type HouseCusp = {
  number: number;
  longitude: number;
  sign: string;
};

export type HouseCusps = {
  system: string;
  system_code: string;
  cusps: HouseCusp[];
};

export type AspectHit = {
  planet_a: string;
  planet_b: string;
  aspect: MajorAspect;
  angle: number;
  orb: number;
};

export type NatalChartResult = {
  planets: NatalPlanet[];
  houses?: HouseCusps | null;
  aspects?: AspectHit[] | null;
  backend: string;
  ephemeris_source: string;
  houses_available: boolean;
  note?: string | null;
};

export type Lagna = {
  sign: string;
  degree: number;
  longitude: number;
  nakshatra: string;
  pada: number;
};

export type GrahaPosition = {
  name: string;
  sign: string;
  degree: number;
  longitude: number;
  house: number | null;
  retrograde: boolean;
  nakshatra?: string | null;
  pada?: number | null;
  rashi_lord: string;
  nakshatra_lord: string;
  /** Sign-level: exalted, debilitated, own_sign. Omitted/null if none. */
  dignity?: "exalted" | "debilitated" | "own_sign" | null;
};

export type Bhava = {
  house: number;
  cusp_longitude: number;
  sign: string;
  lord: string;
};

export type DivisionalPlacement = {
  name: string;
  sign: string;
};

export type DivisionalChart = {
  lagna?: { sign: string } | null;
  grahas: DivisionalPlacement[];
};

export type MangalDoshaCheck = {
  reference: "lagna" | "moon" | "venus";
  house_from_reference: number;
  dosha_present: boolean;
  cancellation_applied: boolean;
  cancellation_rules: string[];
};

export type MangalDoshaResult = {
  house_counting: "whole_sign";
  dosha_houses: [number, number, number, number, number, number];
  from_lagna: MangalDoshaCheck;
  from_moon: MangalDoshaCheck;
  from_venus: MangalDoshaCheck;
};

export type KundliResult = {
  lagna?: Lagna | null;
  grahas: GrahaPosition[];
  bhavas?: Bhava[] | null;
  /** Sign-only Navamsha. Same node_mode as D1 grahas. Absent when birth time is unknown. */
  d9?: DivisionalChart | null;
  /** Whole-sign Mars from Lagna, Moon, and Venus separately. Absent when birth time is unknown. */
  mangal_dosha?: MangalDoshaResult | null;
  backend: string;
  houses_available: boolean;
  note?: string | null;
};

export type CombinedChartResult = {
  western?: NatalChartResult | null;
  vedic?: KundliResult | null;
};

export type SynastryRequest = {
  person_a: BirthEventRequest;
  person_b: BirthEventRequest;
};

export type SynastryResult = {
  aspects: AspectHit[];
  backend: string;
  ephemeris_source: string;
  person_a_houses_available: boolean;
  person_b_houses_available: boolean;
};

export type KootaName =
  | "varna"
  | "vashya"
  | "tara"
  | "yoni"
  | "graha_maitri"
  | "gana"
  | "bhakoot"
  | "nadi";

export type GunaMilanMoon = {
  nakshatra: string;
  sign: string;
  pada: number;
  nadi: string;
  gana: string;
  yoni: string;
  varna: string;
  vashya: string;
  rashi_lord: string;
};

export type KootaScore = {
  name: KootaName;
  obtained: number;
  maximum: number;
  detail: string;
};

export type GunaMilanRequest = {
  person_a: BirthEventRequest;
  person_b: BirthEventRequest;
};

export type GunaMilanResult = {
  person_a: GunaMilanMoon;
  person_b: GunaMilanMoon;
  kootas: KootaScore[];
  total: number;
  maximum: number;
  nadi_dosha: boolean;
  nadi_dosha_note: string;
  backend: string;
};

export type EclipticLongitude = {
  tropical: number;
  sidereal: number;
};

export type PlanetaryPositions = {
  sun: EclipticLongitude;
  moon: EclipticLongitude;
  mercury: EclipticLongitude;
  venus: EclipticLongitude;
  mars: EclipticLongitude;
  jupiter: EclipticLongitude;
  saturn: EclipticLongitude;
  rahu: EclipticLongitude;
  ketu: EclipticLongitude;
  lahiri_ayanamsha: number;
  precision_note?: string | null;
};

export type DashaPeriod = {
  lord: string;
  start: string;
  end: string;
  duration_years: number;
  antardasha?: DashaPeriod[];
  pratyantardasha?: DashaPeriod[];
};

export type DashaTimeline = {
  system: string;
  periods: DashaPeriod[];
  backend: string;
};

export type LocationCandidate = {
  city: string;
  region?: string | null;
  country: string;
  latitude: number;
  longitude: number;
  display_name?: string | null;
  timezone?: string | null;
};

export type LocationSearchParams = {
  query: string;
  limit?: number;
};

export type PanchangQuery = PlaceInput & {
  date?: string;
};

export type CivilTime = string;

export type PanchangLimb = {
  index: number;
  name: string;
  ends_at?: CivilTime | null;
};

export type TimeWindow = {
  start: CivilTime;
  end: CivilTime;
};

export type ChoghadiyaPeriod = {
  name: string;
  start: CivilTime;
  end: CivilTime;
  session: "day" | "night";
};

export type PanchangResult = {
  date: string;
  latitude: number;
  longitude: number;
  timezone: string;
  tithi: PanchangLimb;
  nakshatra: PanchangLimb;
  yoga: PanchangLimb;
  karana: PanchangLimb;
  vaara: PanchangLimb;
  sunrise: CivilTime;
  sunset: CivilTime;
  moonrise: CivilTime;
  moonset: CivilTime;
  choghadiya: ChoghadiyaPeriod[];
  rahu_kaal: TimeWindow;
  yamaganda: TimeWindow;
  gulika: TimeWindow;
  abhijit_muhurta: TimeWindow;
};

export type MoonVisibilityResult = {
  date: string;
  latitude: number;
  longitude: number;
  timezone: string;
  sunset: CivilTime;
  elongation_degrees: number;
  moon_altitude_degrees: number;
};

export type NumerologySystem = "pythagorean" | "chaldean";

export type NumerologyProfileRequest = {
  full_name: string;
  birth_date: string;
  target_date: string;
  system?: NumerologySystem;
};

export type PinnaclePeriod = {
  number: number;
  start_age: number;
  end_age: number | null;
};

export type NumerologyNumberQualities = {
  value: number;
  ruling_planet: string | null;
  element: string | null;
  friendly_numbers: number[];
  discordant_numbers: number[];
  auspicious_day: string | null;
};

export type LoShuCell = {
  digit: number;
  count: number;
  void: boolean;
};

export type LoShuGrid = {
  rows: LoShuCell[][];
};

export type NumerologyProfileResult = {
  full_name: string;
  birth_date: string;
  target_date: string;
  life_path: NumerologyNumberQualities;
  destiny: NumerologyNumberQualities;
  soul_urge: NumerologyNumberQualities;
  personality: NumerologyNumberQualities;
  personal_year: number;
  personal_month: number;
  personal_day: number;
  maturity: NumerologyNumberQualities;
  karmic_lessons: number[];
  hidden_passion: number[];
  pinnacles: PinnaclePeriod[];
  challenges: number[];
  birth_day: NumerologyNumberQualities;
  lo_shu_grid: LoShuGrid;
  system: NumerologySystem;
};

export type ApiErrorBody = {
  code: string;
  message: string;
  retryable: boolean;
  details?: unknown[];
};

export type ApiErrorResponse = {
  error: ApiErrorBody;
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryable: boolean;
  readonly details: unknown[];
  /** Seconds to wait before retrying, when the upstream sent Retry-After. */
  readonly retryAfterSeconds: number | null;

  constructor(
    status: number,
    body: ApiErrorBody,
    options?: { retryAfterSeconds?: number | null },
  ) {
    super(body.message);
    this.name = "ApiError";
    this.status = status;
    this.code = body.code;
    this.retryable = body.retryable;
    this.details = body.details ?? [];
    this.retryAfterSeconds = options?.retryAfterSeconds ?? null;
  }
}
