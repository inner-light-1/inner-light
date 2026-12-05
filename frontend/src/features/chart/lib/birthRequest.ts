// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { BirthEventRequest, ChartRequest, ChartSystem } from "@/shared/api/types";

import type { BirthFormValue } from "@/features/chart/components/BirthDetailsFields";
import { parse24Hour, to24Hour } from "@/features/chart/lib/time12";

function toApiBirthTime(time: string): string | null {
  const parsed = parse24Hour(time);
  if (!parsed) return null;
  return to24Hour(parsed);
}

export function toBirthEventRequest(form: BirthFormValue): BirthEventRequest | null {
  if (!form.date || !form.city.trim() || !form.country.trim()) return null;
  if (!form.unknownTime && !form.time) return null;
  const birthTime = form.unknownTime ? null : toApiBirthTime(form.time);
  if (!form.unknownTime && !birthTime) return null;
  return {
    birth_date: form.date,
    birth_time: birthTime,
    birth_time_unknown: form.unknownTime,
    place: { city: form.city.trim(), country: form.country.trim() },
    house_system: form.houseSystem || "P",
  };
}

export function toChartRequest(
  form: BirthFormValue,
  system: ChartSystem = "both",
): ChartRequest | null {
  const body = toBirthEventRequest(form);
  if (!body) return null;
  return { ...body, system };
}

export function emptyBirthForm(overrides?: Partial<BirthFormValue>): BirthFormValue {
  return {
    name: "",
    gender: "",
    date: "",
    time: "",
    unknownTime: false,
    city: "",
    country: "",
    latitude: null,
    longitude: null,
    houseSystem: "W",
    ayanamsha: "lahiri",
    ...overrides,
  };
}
