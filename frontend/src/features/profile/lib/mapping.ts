// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { BirthFormValue } from "@/features/chart/components/BirthDetailsFields";
import { emptyBirthForm } from "@/features/chart/lib/birthRequest";
import { EMPTY_SAVED_PLACE, type SavedPerson, type SavedPlace } from "@/features/profile/lib/schema";
import { numerologyIdentityKey, personIdentityKey } from "@/features/profile/lib/parse";

export function savedPlaceFromForm(value: {
  city: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
}): SavedPlace {
  return {
    city: value.city.trim(),
    country: value.country.trim(),
    latitude: value.latitude,
    longitude: value.longitude,
  };
}

export function personFromBirthForm(
  form: BirthFormValue,
  id?: string,
): Omit<SavedPerson, "updated_at"> {
  return {
    id: id ?? "",
    name: form.name.trim(),
    gender: form.gender,
    birth_date: form.date,
    birth_time: form.unknownTime ? null : form.time || null,
    birth_time_unknown: form.unknownTime,
    place: savedPlaceFromForm(form),
    house_system: form.houseSystem || "P",
    ayanamsha: form.ayanamsha,
  };
}

export function birthFormFromPerson(
  person: SavedPerson,
  overrides?: Partial<BirthFormValue>,
): BirthFormValue {
  return emptyBirthForm({
    name: person.name,
    gender: person.gender,
    date: person.birth_date,
    time: person.birth_time_unknown ? "" : (person.birth_time ?? ""),
    unknownTime: person.birth_time_unknown,
    city: person.place.city,
    country: person.place.country,
    latitude: person.place.latitude,
    longitude: person.place.longitude,
    houseSystem: person.house_system,
    ayanamsha: person.ayanamsha,
    ...overrides,
  });
}

export function personFromNumerology(
  form: { fullName: string; birthDate: string },
  id?: string,
): Omit<SavedPerson, "updated_at"> {
  return {
    id: id ?? "",
    name: form.fullName.trim(),
    gender: "",
    birth_date: form.birthDate,
    birth_time: null,
    birth_time_unknown: true,
    place: EMPTY_SAVED_PLACE,
    house_system: "P",
    ayanamsha: "lahiri",
  };
}

export function applyPersonToNumerology<T extends { fullName: string; birthDate: string }>(
  form: T,
  person: SavedPerson,
): T {
  return {
    ...form,
    fullName: person.name,
    birthDate: person.birth_date,
  };
}

export function applyPlaceToPanchang<
  T extends { city: string; country: string; latitude: number | null; longitude: number | null },
>(form: T, place: SavedPlace): T {
  return {
    ...form,
    city: place.city,
    country: place.country,
    latitude: place.latitude,
    longitude: place.longitude,
  };
}

export function placeSelectionFromSaved(place: SavedPlace) {
  return {
    city: place.city,
    country: place.country,
    displayName: place.city && place.country ? `${place.city}, ${place.country}` : place.city,
    latitude: place.latitude,
    longitude: place.longitude,
  };
}

export function formHasPersonDetails(form: BirthFormValue): boolean {
  return Boolean(form.date || form.name.trim() || form.city.trim());
}

export function canSaveBirthPerson(form: BirthFormValue): boolean {
  if (!form.date) return false;
  if (!form.unknownTime && !form.time) return false;
  return Boolean(form.city.trim() && form.country.trim());
}

export function canSaveNumerologyPerson(form: { fullName: string; birthDate: string }): boolean {
  return Boolean(form.fullName.trim() && form.birthDate);
}

export function matchPersonByBirthForm(
  people: SavedPerson[],
  form: BirthFormValue,
): SavedPerson | undefined {
  const draft = personFromBirthForm(form);
  const identity = personIdentityKey(draft);
  return (
    people.find((row) => personIdentityKey(row) === identity) ??
    people.find(
      (row) => numerologyIdentityKey(row.name, row.birth_date) === numerologyIdentityKey(form.name, form.date),
    )
  );
}

export function matchPersonByNumerology(
  people: SavedPerson[],
  form: { fullName: string; birthDate: string },
): SavedPerson | undefined {
  return people.find(
    (row) =>
      numerologyIdentityKey(row.name, row.birth_date) ===
      numerologyIdentityKey(form.fullName, form.birthDate),
  );
}

export function personOptionLabel(person: SavedPerson): string {
  const name = person.name.trim() || "Unnamed";
  return `${name} · ${person.birth_date}`;
}
