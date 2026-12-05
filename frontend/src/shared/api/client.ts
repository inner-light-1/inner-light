// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Browser-safe API client. Calls the public inner-light-api directly
 * (`https://api.inner-light.live` unless NEXT_PUBLIC_INNER_LIGHT_API_BASE_URL overrides it);
 * there are no same-origin /api/* Route Handlers under static export.
 * The server-only client with the API key lives in server.ts and must not be imported
 * from Client Components or hooks.
 *
 * Identical requests are cached in memory for 60s by the request layer (see request.ts).
 */
import { createAstrologyApi } from "@/shared/api/operations";
import { PUBLIC_BACKEND_PATHS } from "@/shared/api/publicBackendPaths";
import { publicApiUrl } from "@/shared/api/publicOrigin";
import { withQuery } from "@/shared/api/request";

export * from "@/shared/api/types";
export type { ApiFetchInit } from "@/shared/api/request";

const api = createAstrologyApi({
  charts: (query) => withQuery(publicApiUrl(PUBLIC_BACKEND_PATHS.charts), query),
  locationSearch: (query) => withQuery(publicApiUrl(PUBLIC_BACKEND_PATHS.locationSearch), query),
  panchang: (query) => withQuery(publicApiUrl(PUBLIC_BACKEND_PATHS.panchang), query),
  choghadiya: (query) => withQuery(publicApiUrl(PUBLIC_BACKEND_PATHS.choghadiya), query),
  moonVisibility: (query) => withQuery(publicApiUrl(PUBLIC_BACKEND_PATHS.moonVisibility), query),
  numerologyProfile: (query) =>
    withQuery(publicApiUrl(PUBLIC_BACKEND_PATHS.numerologyProfile), query),
  dasha: (query) => withQuery(publicApiUrl(PUBLIC_BACKEND_PATHS.dasha), query),
  positions: (query) => withQuery(publicApiUrl(PUBLIC_BACKEND_PATHS.positions), query),
  synastry: (query) => withQuery(publicApiUrl(PUBLIC_BACKEND_PATHS.synastry), query),
  gunaMilan: (query) => withQuery(publicApiUrl(PUBLIC_BACKEND_PATHS.gunaMilan), query),
});

export const getChart = api.getChart;
export const searchLocation = api.searchLocation;
export const getPanchang = api.getPanchang;
export const getChoghadiya = api.getChoghadiya;
export const getMoonVisibility = api.getMoonVisibility;
export const getNumerologyProfile = api.getNumerologyProfile;
export const getDasha = api.getDasha;
export const getPlanetaryPositions = api.getPlanetaryPositions;
export const getSynastry = api.getSynastry;
export const getGunaMilan = api.getGunaMilan;
