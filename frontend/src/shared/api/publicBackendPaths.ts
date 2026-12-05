// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Browser-safe copy of the inner-light-api paths used by static-export client code.
 *
 * Intentionally duplicated from `backendPaths.ts`, which imports `server-only`
 * and must never be pulled into a Client Component bundle. Keep both in sync.
 */
export const PUBLIC_BACKEND_PATHS = {
  charts: "/api/v1/astrology/charts",
  dasha: "/api/v1/astrology/vedic/dasha",
  positions: "/api/v1/astrology/western/positions",
  synastry: "/api/v1/astrology/western/synastry",
  gunaMilan: "/api/v1/astrology/vedic/synastry/guna-milan",
  locationSearch: "/api/v1/location/search",
  panchang: "/api/v1/panchang",
  choghadiya: "/api/v1/panchang/choghadiya",
  moonVisibility: "/api/v1/panchang/moon-visibility",
  numerologyProfile: "/api/v1/numerology/profile",
} as const;
