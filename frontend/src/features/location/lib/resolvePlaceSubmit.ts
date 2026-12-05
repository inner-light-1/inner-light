// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { PlaceAutocompleteHandle, PlaceSelection } from "@/features/location/components/PlaceAutocomplete";
import { decideTypedPlaceSubmit } from "@/features/location/lib/placeAutocompleteBehavior";

export type PlaceFields = {
  city: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  timezone?: string | null;
};

/**
 * Resolve a typed place on form submit. Never accepts city+country without coords.
 * On failure, focuses the field and shows the inline error.
 */
export function resolvePlaceOnSubmit(
  value: PlaceFields,
  place: PlaceAutocompleteHandle | null,
): { ok: true; place: PlaceFields } | { ok: false } {
  const decision = decideTypedPlaceSubmit({
    hasCoords: value.latitude != null && value.longitude != null,
    hasCityAndCountry: Boolean(value.city.trim() && value.country.trim()),
    suggestionCount: place?.getSuggestionCount() ?? 0,
    hasExactMatch: place?.hasExactMatch() ?? false,
  });

  if (decision.kind === "already-ready") {
    return { ok: true, place: value };
  }

  let selected: PlaceSelection | null = null;
  if (decision.kind === "select-exact") {
    selected = place?.commitExactMatch() ?? null;
  } else if (decision.kind === "select-top") {
    selected = place?.commitTopSuggestion() ?? null;
  }

  if (!selected || selected.latitude == null || selected.longitude == null) {
    place?.focusAndShowError();
    return { ok: false };
  }

  return {
    ok: true,
    place: {
      city: selected.city,
      country: selected.country,
      latitude: selected.latitude,
      longitude: selected.longitude,
      timezone: selected.timezone ?? null,
    },
  };
}
