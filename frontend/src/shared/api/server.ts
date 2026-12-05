// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import "server-only";

import { BACKEND_PATHS } from "@/shared/api/backendPaths";
import { createAstrologyApi } from "@/shared/api/operations";
import { withQuery } from "@/shared/api/request";
import { ApiError } from "@/shared/api/types";

export * from "@/shared/api/types";
export type { ApiFetchInit } from "@/shared/api/request";

/**
 * Server-only calls to inner-light-api. Used by Route Handlers and RSC.
 * Never import this module from a Client Component.
 */
function isLoopbackOrigin(origin: string): boolean {
  try {
    const host = new URL(origin).hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "::1";
  } catch {
    return false;
  }
}

export function getBackendOrigin(): string | null {
  const raw = process.env.INNER_LIGHT_API_BASE_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/$/, "");
}

/** True on Vercel, Cloudflare Pages, or similar hosted deploys (not local next dev). */
export function isHostedDeploy(): boolean {
  return (
    Boolean(process.env.VERCEL) ||
    Boolean(process.env.CLOUDFLARE) ||
    Boolean(process.env.CF_PAGES)
  );
}

/** Hosted builds have no local API; prerender must not target 127.0.0.1 / localhost. */
export function shouldSkipAlmanacPrerender(): boolean {
  const origin = getBackendOrigin();
  if (!origin) return true;
  return isHostedDeploy() && isLoopbackOrigin(origin);
}

function backendOrigin(): string {
  const origin = getBackendOrigin();
  if (!origin) {
    throw new ApiError(500, {
      code: "missing_api_base_url",
      message: "INNER_LIGHT_API_BASE_URL is not configured",
      retryable: false,
    });
  }
  if (isHostedDeploy() && isLoopbackOrigin(origin)) {
    throw new ApiError(500, {
      code: "invalid_api_base_url",
      message:
        "INNER_LIGHT_API_BASE_URL cannot be localhost or 127.0.0.1 on a hosted deploy; set it to the public API origin",
      retryable: false,
    });
  }
  return origin;
}

function backendUrl(path: string, query?: string): string {
  return withQuery(`${backendOrigin()}${path}`, query);
}

const api = createAstrologyApi({
  charts: (query) => backendUrl(BACKEND_PATHS.charts, query),
  locationSearch: (query) => backendUrl(BACKEND_PATHS.locationSearch, query),
  panchang: (query) => backendUrl(BACKEND_PATHS.panchang, query),
  choghadiya: (query) => backendUrl(BACKEND_PATHS.choghadiya, query),
  moonVisibility: (query) => backendUrl(BACKEND_PATHS.moonVisibility, query),
  numerologyProfile: (query) => backendUrl(BACKEND_PATHS.numerologyProfile, query),
  dasha: (query) => backendUrl(BACKEND_PATHS.dasha, query),
  positions: (query) => backendUrl(BACKEND_PATHS.positions, query),
  synastry: (query) => backendUrl(BACKEND_PATHS.synastry, query),
  gunaMilan: (query) => backendUrl(BACKEND_PATHS.gunaMilan, query),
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
