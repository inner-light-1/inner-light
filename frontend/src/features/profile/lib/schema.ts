// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { AyanamshaValue, BirthGender } from "@/features/chart/components/BirthDetailsFields";

/** Browser-only saved people. Field names follow BirthEventRequest / BirthFormValue. */
export const SAVED_STORE_KEY = "inner-light.saved-people";
export const SAVED_STORE_VERSION = 1;
export const MAX_SAVED_PEOPLE = 40;
export const MAX_SAVED_PLACES = 12;

export type SavedPlace = {
  city: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
};

export type SavedPerson = {
  id: string;
  name: string;
  gender: BirthGender;
  birth_date: string;
  birth_time: string | null;
  birth_time_unknown: boolean;
  place: SavedPlace;
  house_system: string;
  ayanamsha: AyanamshaValue;
  updated_at: string;
};

export type SavedStoreV1 = {
  version: 1;
  people: SavedPerson[];
  activePersonId: string | null;
  places: SavedPlace[];
};

export type SavedStore = SavedStoreV1;

export const EMPTY_SAVED_STORE: SavedStore = {
  version: SAVED_STORE_VERSION,
  people: [],
  activePersonId: null,
  places: [],
};

export const EMPTY_SAVED_PLACE: SavedPlace = {
  city: "",
  country: "",
  latitude: null,
  longitude: null,
};
