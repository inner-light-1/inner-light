// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { LocationCandidate } from "@/shared/api/types";

export type LocalPlaceRow = {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  /** Admin1 / district name used for local prefix search. */
  district: string;
};

type PlaceTuple = [string, string, number, number, string] | [string, string, number, number, string, string];

type PlacesFile = {
  attribution?: string;
  count?: number;
  places: PlaceTuple[];
};

let loadPromise: Promise<LocalPlaceRow[]> | null = null;
let placesCache: LocalPlaceRow[] | null = null;

function rowFromTuple(tuple: PlaceTuple): LocalPlaceRow {
  return {
    name: tuple[0],
    country: tuple[1],
    latitude: tuple[2],
    longitude: tuple[3],
    timezone: tuple[4],
    district: typeof tuple[5] === "string" ? tuple[5] : "",
  };
}

async function loadPlacesFile(): Promise<PlacesFile> {
  try {
    const gzipRes = await fetch("/data/places.json.gz", {
      credentials: "same-origin",
      headers: { Accept: "application/json, application/gzip, */*" },
    });
    if (gzipRes.ok) {
      const encoding = gzipRes.headers.get("content-encoding")?.toLowerCase() ?? "";
      const contentType = gzipRes.headers.get("content-type")?.toLowerCase() ?? "";
      if (encoding.includes("gzip") || contentType.includes("json")) {
        return (await gzipRes.json()) as PlacesFile;
      }
      if (typeof DecompressionStream !== "undefined" && gzipRes.body) {
        const stream = gzipRes.body.pipeThrough(new DecompressionStream("gzip"));
        const text = await new Response(stream).text();
        return JSON.parse(text) as PlacesFile;
      }
    }
  } catch {
    // fall through
  }
  const res = await fetch("/data/places.json", { credentials: "same-origin" });
  if (!res.ok) {
    throw new Error(`Failed to load places index (${res.status})`);
  }
  return (await res.json()) as PlacesFile;
}

/** Lazy-load the GeoNames-derived place index (gzip preferred). */
export function loadLocalPlaces(): Promise<LocalPlaceRow[]> {
  if (placesCache) return Promise.resolve(placesCache);
  if (loadPromise) return loadPromise;
  loadPromise = loadPlacesFile()
    .then((file) => {
      placesCache = (file.places ?? []).map(rowFromTuple);
      return placesCache;
    })
    .catch((error) => {
      loadPromise = null;
      throw error;
    });
  return loadPromise;
}

export function localPlaceToCandidate(place: LocalPlaceRow): LocationCandidate {
  const display = place.district
    ? `${place.name}, ${place.district}, ${place.country}`
    : `${place.name}, ${place.country}`;
  return {
    city: place.name,
    region: place.district || null,
    country: place.country,
    latitude: place.latitude,
    longitude: place.longitude,
    display_name: display,
    timezone: place.timezone,
  };
}

function matchesPrefix(place: LocalPlaceRow, needle: string): boolean {
  const name = place.name.toLowerCase();
  const country = place.country.toLowerCase();
  if (name.startsWith(needle)) return true;
  if (`${name}, ${country}`.startsWith(needle) || `${name} ${country}`.startsWith(needle)) return true;
  if (place.district) {
    const district = place.district.toLowerCase();
    if (district.startsWith(needle)) return true;
    if (`${name} ${district}`.startsWith(needle)) return true;
    if (`${name}, ${district}`.startsWith(needle)) return true;
    if (`${name}, ${district}, ${country}`.startsWith(needle)) return true;
  }
  return false;
}

/** Prefix search over the in-memory index (name + optional district). */
export function searchLocalPlaces(query: string, limit = 8): LocationCandidate[] {
  if (!placesCache || !placesCache.length) return [];
  const needle = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (!needle) return [];
  const out: LocationCandidate[] = [];
  for (const place of placesCache) {
    if (matchesPrefix(place, needle)) {
      out.push(localPlaceToCandidate(place));
      if (out.length >= limit) break;
    }
  }
  return out;
}

export function findExactCandidateMatch(
  query: string,
  candidates: LocationCandidate[],
): LocationCandidate | null {
  const needle = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (!needle || !candidates.length) return null;
  for (const candidate of candidates) {
    const display = (candidate.display_name ?? `${candidate.city}, ${candidate.country}`)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
    const cityCountry = `${candidate.city}, ${candidate.country}`.toLowerCase().replace(/\s+/g, " ");
    const cityOnly = candidate.city.trim().toLowerCase();
    if (display === needle || cityCountry === needle || cityOnly === needle) {
      return candidate;
    }
  }
  return null;
}

export function localPlacesReady(): boolean {
  return Boolean(placesCache?.length);
}
