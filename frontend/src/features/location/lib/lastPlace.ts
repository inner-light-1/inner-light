// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export type StoredPlace = {
  city: string;
  country: string;
  displayName?: string;
  latitude: number;
  longitude: number;
  timezone?: string | null;
};

export const LAST_PLACE_STORAGE_KEY = "inner-light:last-place:v1";

export function readLastPlace(
  storage: Pick<Storage, "getItem"> | null | undefined = typeof localStorage !== "undefined"
    ? localStorage
    : null,
): StoredPlace | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(LAST_PLACE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredPlace>;
    if (typeof parsed.city !== "string" || typeof parsed.country !== "string") return null;
    if (!parsed.city.trim() || !parsed.country.trim()) return null;
    if (typeof parsed.latitude !== "number" || typeof parsed.longitude !== "number") return null;
    return {
      city: parsed.city,
      country: parsed.country,
      displayName:
        typeof parsed.displayName === "string"
          ? parsed.displayName
          : `${parsed.city}, ${parsed.country}`,
      latitude: parsed.latitude,
      longitude: parsed.longitude,
      timezone: typeof parsed.timezone === "string" ? parsed.timezone : null,
    };
  } catch {
    return null;
  }
}

export function writeLastPlace(
  place: StoredPlace,
  storage: Pick<Storage, "setItem"> | null | undefined = typeof localStorage !== "undefined"
    ? localStorage
    : null,
): void {
  if (!storage) return;
  if (!place.city.trim() || !place.country.trim()) return;
  try {
    storage.setItem(
      LAST_PLACE_STORAGE_KEY,
      JSON.stringify({
        city: place.city,
        country: place.country,
        displayName: place.displayName ?? `${place.city}, ${place.country}`,
        latitude: place.latitude,
        longitude: place.longitude,
        timezone: place.timezone ?? null,
      }),
    );
  } catch {
    // Quota or private mode.
  }
}
