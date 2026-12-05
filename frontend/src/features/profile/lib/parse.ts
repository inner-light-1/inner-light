// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { AyanamshaValue, BirthGender } from "@/features/chart/components/BirthDetailsFields";

import {
  EMPTY_SAVED_PLACE,
  EMPTY_SAVED_STORE,
  SAVED_STORE_VERSION,
  type SavedPerson,
  type SavedPlace,
  type SavedStore,
} from "@/features/profile/lib/schema";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const CIVIL_TIME = /^\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asTrimmed(value: unknown): string {
  return asString(value).trim();
}

function parseGender(value: unknown): BirthGender {
  if (value === "female" || value === "male" || value === "other" || value === "") return value;
  return "";
}

function parseAyanamsha(value: unknown): AyanamshaValue {
  return "lahiri";
}

function parseHouseSystem(value: unknown): string {
  if (value === "P" || value === "W" || value === "K") return value;
  return "P";
}

function parseCoord(value: unknown, min: number, max: number): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (value < min || value > max) return null;
  return value;
}

function parseIsoDate(value: unknown): string | null {
  const text = asTrimmed(value);
  return ISO_DATE.test(text) ? text : null;
}

function parseCivilTime(value: unknown): string | null {
  if (value == null) return null;
  const text = asTrimmed(value);
  if (!text) return null;
  if (!CIVIL_TIME.test(text)) return null;
  if (text.length === 5) return `${text}:00`;
  return text.slice(0, 8);
}

export function parseSavedPlace(value: unknown): SavedPlace | null {
  if (!isRecord(value)) return null;
  const city = asTrimmed(value.city);
  const country = asTrimmed(value.country);
  if (!city && !country) {
    const latitude = parseCoord(value.latitude, -90, 90);
    const longitude = parseCoord(value.longitude, -180, 180);
    if (latitude == null || longitude == null) return null;
    return { city: "", country: "", latitude, longitude };
  }
  if (!city || !country) return null;
  return {
    city,
    country,
    latitude: parseCoord(value.latitude, -90, 90),
    longitude: parseCoord(value.longitude, -180, 180),
  };
}

export function parseSavedPerson(value: unknown): SavedPerson | null {
  if (!isRecord(value)) return null;
  const id = asTrimmed(value.id);
  const birth_date = parseIsoDate(value.birth_date);
  if (!id || !birth_date) return null;
  const birth_time_unknown = value.birth_time_unknown === true;
  const birth_time = birth_time_unknown ? null : parseCivilTime(value.birth_time);
  if (!birth_time_unknown && !birth_time) return null;
  const place = parseSavedPlace(value.place) ?? EMPTY_SAVED_PLACE;
  const updated_at = parseIsoDate(asString(value.updated_at).slice(0, 10))
    ? asString(value.updated_at)
    : new Date(0).toISOString();
  return {
    id,
    name: asString(value.name).trim(),
    gender: parseGender(value.gender),
    birth_date,
    birth_time,
    birth_time_unknown,
    place,
    house_system: parseHouseSystem(value.house_system),
    ayanamsha: parseAyanamsha(value.ayanamsha),
    updated_at,
  };
}

export function parseSavedStore(value: unknown): SavedStore {
  if (!isRecord(value)) return EMPTY_SAVED_STORE;
  if (value.version !== SAVED_STORE_VERSION) return EMPTY_SAVED_STORE;
  const people = Array.isArray(value.people)
    ? value.people.map(parseSavedPerson).filter((row): row is SavedPerson => row != null)
    : [];
  const places = Array.isArray(value.places)
    ? value.places.map(parseSavedPlace).filter((row): row is SavedPlace => row != null)
    : [];
  const activePersonId = asTrimmed(value.activePersonId) || null;
  const activeExists = activePersonId != null && people.some((person) => person.id === activePersonId);
  return {
    version: SAVED_STORE_VERSION,
    people,
    activePersonId: activeExists ? activePersonId : null,
    places,
  };
}

export function placeKey(place: SavedPlace): string {
  const city = place.city.trim().toLowerCase();
  const country = place.country.trim().toLowerCase();
  if (city && country) return `${city}|${country}`;
  if (place.latitude != null && place.longitude != null) {
    return `${place.latitude.toFixed(4)},${place.longitude.toFixed(4)}`;
  }
  return "";
}

export function personIdentityKey(person: Pick<
  SavedPerson,
  "name" | "birth_date" | "birth_time" | "birth_time_unknown" | "place"
>): string {
  const name = person.name.trim().toLowerCase();
  const time = person.birth_time_unknown ? "unknown" : (person.birth_time ?? "");
  return `${name}|${person.birth_date}|${time}|${placeKey(person.place)}`;
}

export function numerologyIdentityKey(name: string, birthDate: string): string {
  return `${name.trim().toLowerCase()}|${birthDate}`;
}
