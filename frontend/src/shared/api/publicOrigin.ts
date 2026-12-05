/**
 * Browser-safe origin of the public inner-light-api (no `server-only`).
 *
 * Default is same-origin (`""`): the static gateway Worker proxies `/api/v1/*` to
 * `api.inner-light.live`, so calculators do not depend on API CORS at the edge.
 *
 * Override with NEXT_PUBLIC_INNER_LIGHT_API_BASE_URL (inlined at build time) only
 * when you intentionally want the browser to call the API host directly.
 * NOTE: the literal `process.env.NEXT_PUBLIC_...` access below is required for
 * Next to inline the value into client bundles; do not read it via a variable.
 */
export const DEFAULT_PUBLIC_API_ORIGIN = "";

function normalizeOrigin(raw: string | undefined): string {
  const trimmed = raw?.trim().replace(/\/+$/, "");
  // Explicit empty / unset → same-origin Worker proxy.
  if (trimmed === undefined || trimmed === "") return DEFAULT_PUBLIC_API_ORIGIN;
  return trimmed;
}

export function getPublicApiOrigin(): string {
  const fromEnv = process.env.NEXT_PUBLIC_INNER_LIGHT_API_BASE_URL;
  // Treat missing env as default same-origin; allow explicit absolute override.
  if (fromEnv === undefined) return DEFAULT_PUBLIC_API_ORIGIN;
  return normalizeOrigin(fromEnv);
}

/** Absolute or same-origin URL for a path like `/api/v1/panchang`. */
export function publicApiUrl(path: string): string {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  const origin = getPublicApiOrigin();
  return origin ? `${origin}${suffix}` : suffix;
}

/** Exposed for tests: same normalization without reading process.env. */
export function normalizePublicApiOrigin(raw: string | undefined): string {
  return normalizeOrigin(raw);
}
