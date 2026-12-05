// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  EMPTY_SAVED_STORE,
  MAX_SAVED_PEOPLE,
  MAX_SAVED_PLACES,
  SAVED_STORE_KEY,
  type SavedPerson,
  type SavedPlace,
  type SavedStore,
} from "@/features/profile/lib/schema";
import {
  numerologyIdentityKey,
  parseSavedStore,
  personIdentityKey,
  placeKey,
} from "@/features/profile/lib/parse";

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

export function readSavedStore(): SavedStore {
  if (typeof window === "undefined") return EMPTY_SAVED_STORE;
  try {
    const raw = window.localStorage.getItem(SAVED_STORE_KEY);
    if (!raw) return EMPTY_SAVED_STORE;
    return parseSavedStore(JSON.parse(raw) as unknown);
  } catch {
    return EMPTY_SAVED_STORE;
  }
}

export function writeSavedStore(store: SavedStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SAVED_STORE_KEY, JSON.stringify(store));
  } catch {
    // Quota or private mode — keep the in-memory copy only.
  }
}

export function rememberPlaceInStore(store: SavedStore, place: SavedPlace): SavedStore {
  const key = placeKey(place);
  if (!key) return store;
  const next: SavedPlace = {
    city: place.city.trim(),
    country: place.country.trim(),
    latitude: place.latitude,
    longitude: place.longitude,
  };
  return {
    ...store,
    places: [next, ...store.places.filter((row) => placeKey(row) !== key)].slice(
      0,
      MAX_SAVED_PLACES,
    ),
  };
}

function mergePerson(
  previous: SavedPerson | undefined,
  incoming: SavedPerson,
  fillOnly = false,
): SavedPerson {
  if (!previous) return incoming;
  if (fillOnly) {
    return {
      ...previous,
      name: incoming.name.trim() || previous.name,
      birth_date: incoming.birth_date || previous.birth_date,
      updated_at: incoming.updated_at,
    };
  }
  const nextPlace =
    incoming.place.city && incoming.place.country ? incoming.place : previous.place;
  return {
    ...previous,
    ...incoming,
    id: previous.id,
    place: nextPlace,
    gender: incoming.gender || previous.gender,
    name: incoming.name.trim() || previous.name,
  };
}

export function upsertPersonInStore(
  store: SavedStore,
  draft: Omit<SavedPerson, "id" | "updated_at"> & { id?: string },
  options?: { fillOnly?: boolean },
): { store: SavedStore; person: SavedPerson } {
  const incoming: SavedPerson = {
    ...draft,
    id: draft.id?.trim() || newId(),
    name: draft.name.trim(),
    updated_at: nowIso(),
  };

  const byId = incoming.id ? store.people.find((row) => row.id === incoming.id) : undefined;
  const byIdentity = store.people.find((row) => personIdentityKey(row) === personIdentityKey(incoming));
  const byNameDate = store.people.find(
    (row) => numerologyIdentityKey(row.name, row.birth_date) === numerologyIdentityKey(incoming.name, incoming.birth_date),
  );
  const existing = byId ?? byIdentity ?? byNameDate;
  const person = mergePerson(existing, incoming, options?.fillOnly === true);

  const people = [
    person,
    ...store.people.filter((row) => row.id !== person.id),
  ].slice(0, MAX_SAVED_PEOPLE);

  let next: SavedStore = {
    ...store,
    people,
    activePersonId: person.id,
  };
  if (person.place.city && person.place.country) {
    next = rememberPlaceInStore(next, person.place);
  }
  return { store: next, person };
}

export function removePersonFromStore(store: SavedStore, id: string): SavedStore {
  const people = store.people.filter((row) => row.id !== id);
  return {
    ...store,
    people,
    activePersonId: store.activePersonId === id ? (people[0]?.id ?? null) : store.activePersonId,
  };
}

export function setActivePersonInStore(store: SavedStore, id: string | null): SavedStore {
  if (id != null && !store.people.some((row) => row.id === id)) {
    return { ...store, activePersonId: null };
  }
  return { ...store, activePersonId: id };
}
