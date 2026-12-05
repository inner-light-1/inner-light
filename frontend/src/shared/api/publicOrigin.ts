// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Browser-safe origin of the public inner-light-api (no `server-only`).
 *
 * Static export has no same-origin /api/* Route Handlers, so client hooks must call
 * the public API directly (CORS allow-listed for https://inner-light.live).
 *
 * Override with NEXT_PUBLIC_INNER_LIGHT_API_BASE_URL (inlined at build time).
 * NOTE: the literal `process.env.NEXT_PUBLIC_...` access below is required for
 * Next to inline the value into client bundles; do not read it via a variable.
 */
export const DEFAULT_PUBLIC_API_ORIGIN = "https://api.inner-light.live";

function normalizeOrigin(raw: string | undefined): string {
  const trimmed = raw?.trim().replace(/\/+$/, "");
  return trimmed ? trimmed : DEFAULT_PUBLIC_API_ORIGIN;
}

export function getPublicApiOrigin(): string {
  return normalizeOrigin(process.env.NEXT_PUBLIC_INNER_LIGHT_API_BASE_URL);
}

/** Absolute URL on the public API for a path like `/api/v1/panchang`. */
export function publicApiUrl(path: string): string {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${getPublicApiOrigin()}${suffix}`;
}

/** Exposed for tests: same normalization without reading process.env. */
export function normalizePublicApiOrigin(raw: string | undefined): string {
  return normalizeOrigin(raw);
}
