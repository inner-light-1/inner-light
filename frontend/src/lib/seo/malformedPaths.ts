// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Helpers + tests for the ghost-URL shapes that next.config.js 301s.
 * Crawlers invented these from React list keys (`${href}:${label}` /
 * `${href}-${date}`) that leaked into the RSC payload. Redirects live only in
 * next.config.js — keep these functions aligned with those rules.
 */

const CIVIL_DATE_SUFFIX = /^(\/(?:guides|blog)\/.+)-(\d{4}-\d{2}-\d{2})$/;

/** `/guides/dhanteras-2026-11-07` → `/guides/dhanteras` (and the blog equivalent). */
export function stripTrailingCivilDatePath(pathname: string): string | null {
  const path = pathname.split("?")[0].split("#")[0] || pathname;
  const match = path.match(CIVIL_DATE_SUFFIX);
  if (!match) return null;
  const cleaned = match[1];
  if (cleaned === "/guides" || cleaned === "/blog") return null;
  return cleaned;
}

/**
 * `/astrology/synastry:Synastry` → `/astrology/synastry`.
 * Only when the segment after the first colon looks like a UI label (no `/`).
 */
export function stripReactKeyLabelPath(pathname: string): string | null {
  const path = decodeURIComponent(pathname.split("?")[0].split("#")[0] || pathname);
  const colon = path.indexOf(":");
  if (colon <= 0) return null;
  const before = path.slice(0, colon);
  const after = path.slice(colon + 1);
  if (!after || after.includes("/")) return null;
  if (!/^[A-Za-z]/.test(after)) return null;
  if (!/^\/[A-Za-z0-9/_#.-]+$/.test(before)) return null;
  // Keep hash out of the redirect target; keys never included hashes as paths.
  return before.split("#")[0] || before;
}

/** First matching cleanup, or null when the path is already fine. */
export function cleanMalformedPath(pathname: string): string | null {
  return stripTrailingCivilDatePath(pathname) ?? stripReactKeyLabelPath(pathname);
}
