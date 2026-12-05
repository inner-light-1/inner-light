// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import "server-only";

/**
 * inner-light-api paths confirmed from GET /openapi.json.
 * Used only by server.ts / Route Handlers. Do not import from Client Components.
 */
export const BACKEND_PATHS = {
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
