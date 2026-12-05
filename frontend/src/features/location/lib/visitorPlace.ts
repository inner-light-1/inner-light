// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Visitor place preference for panchang-style pages (not birth-place fields).
 * Stored only in the browser; never sent to a profile store.
 */

export const VISITOR_PLACE_STORAGE_KEY = "inner-light:visitor-place:v1";

/** Session flag so the (optional, injected) geo lookup is attempted at most once per tab session. */
export const VISITOR_GEO_ATTEMPTED_KEY = "inner-light:visitor-geo-attempted:v1";

export type VisitorPlaceSource = "saved" | "ip" | "precise" | "manual" | "default";

export type VisitorPlace = {
  city: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  timezone?: string | null;
  source: Exclude<VisitorPlaceSource, "saved" | "default">;
};

export type GeoApiResponse =
  | {
      available: true;
      city: string;
      country: string;
      latitude: number;
      longitude: number;
      timezone: string | null;
    }
  | { available: false };

export function isCompleteVisitorPlace(place: {
  city: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
}): boolean {
  if (place.latitude != null && place.longitude != null) return true;
  return Boolean(place.city.trim() && place.country.trim());
}

export function readSavedVisitorPlace(
  storage: Pick<Storage, "getItem"> | null | undefined = typeof localStorage !== "undefined"
    ? localStorage
    : null,
): VisitorPlace | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(VISITOR_PLACE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<VisitorPlace> & { version?: number };
    if (parsed.version !== 1) return null;
    if (typeof parsed.city !== "string" || typeof parsed.country !== "string") return null;
    const latitude =
      typeof parsed.latitude === "number" && Number.isFinite(parsed.latitude)
        ? parsed.latitude
        : null;
    const longitude =
      typeof parsed.longitude === "number" && Number.isFinite(parsed.longitude)
        ? parsed.longitude
        : null;
    const source =
      parsed.source === "ip" || parsed.source === "precise" || parsed.source === "manual"
        ? parsed.source
        : "manual";
    const place: VisitorPlace = {
      city: parsed.city,
      country: parsed.country,
      latitude,
      longitude,
      timezone: typeof parsed.timezone === "string" ? parsed.timezone : null,
      source,
    };
    return isCompleteVisitorPlace(place) ? place : null;
  } catch {
    return null;
  }
}

export function writeSavedVisitorPlace(
  place: VisitorPlace,
  storage: Pick<Storage, "setItem"> | null | undefined = typeof localStorage !== "undefined"
    ? localStorage
    : null,
): void {
  if (!storage || !isCompleteVisitorPlace(place)) return;
  storage.setItem(
    VISITOR_PLACE_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      city: place.city,
      country: place.country,
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: place.timezone ?? null,
      source: place.source,
    }),
  );
}

/**
 * Precedence: saved localStorage → IP geo (once) → page default.
 * IP geo is unavailable under static export; `fetchGeo` is an optional injected hook (tests).
 */
export async function resolveVisitorPlace(options: {
  pageDefault: {
    city: string;
    country: string;
    latitude: number | null;
    longitude: number | null;
  };
  readSaved?: () => VisitorPlace | null;
  writeSaved?: (place: VisitorPlace) => void;
  fetchGeo?: () => Promise<GeoApiResponse>;
  geoAttempted?: () => boolean;
  markGeoAttempted?: () => void;
}): Promise<{ place: VisitorPlace | null; source: VisitorPlaceSource }> {
  const readSaved = options.readSaved ?? (() => readSavedVisitorPlace());
  const writeSaved = options.writeSaved ?? ((place) => writeSavedVisitorPlace(place));
  const saved = readSaved();
  if (saved) {
    return { place: saved, source: "saved" };
  }

  const pageHasPlace = isCompleteVisitorPlace(options.pageDefault);
  // Shared / bookmarked URL place counts as the page default — skip IP override.
  if (pageHasPlace) {
    return {
      place: {
        city: options.pageDefault.city,
        country: options.pageDefault.country,
        latitude: options.pageDefault.latitude,
        longitude: options.pageDefault.longitude,
        source: "manual",
      },
      source: "default",
    };
  }

  const geoAttempted =
    options.geoAttempted ??
    (() => {
      if (typeof sessionStorage === "undefined") return false;
      return sessionStorage.getItem(VISITOR_GEO_ATTEMPTED_KEY) === "1";
    });
  const markGeoAttempted =
    options.markGeoAttempted ??
    (() => {
      if (typeof sessionStorage === "undefined") return;
      sessionStorage.setItem(VISITOR_GEO_ATTEMPTED_KEY, "1");
    });

  if (!geoAttempted()) {
    markGeoAttempted();
    // Static export has no server-side IP geo, so it is unavailable by default
    // (callers fall back to the page default / browser geolocation / manual entry).
    const fetchGeo =
      options.fetchGeo ?? (async (): Promise<GeoApiResponse> => ({ available: false }));
    const geo = await fetchGeo();
    if (geo.available) {
      const place: VisitorPlace = {
        city: geo.city || "Approximate location",
        country: geo.country || "",
        latitude: geo.latitude,
        longitude: geo.longitude,
        timezone: geo.timezone,
        source: "ip",
      };
      // IP may return city without country ISO in some edge cases — coords alone are enough.
      if (isCompleteVisitorPlace(place) || (place.latitude != null && place.longitude != null)) {
        if (!place.country) place.country = "Local";
        writeSaved(place);
        return { place, source: "ip" };
      }
    }
  }

  return { place: null, source: "default" };
}

export function requestBrowserGeolocation(): Promise<VisitorPlace> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocation is not available."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || null;
        resolve({
          city: "Current location",
          country: "Local",
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          timezone,
          source: "precise",
        });
      },
      (error) => {
        reject(error);
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 15_000 },
    );
  });
}
