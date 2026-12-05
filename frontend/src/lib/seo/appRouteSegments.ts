// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * App Router dynamic folders (`[slug]`, `[city]`, …) must never be treated as
 * concrete URL path segments (e.g. sitemap entries).
 */
export function isConcreteAppRouteSegment(name: string): boolean {
  return !name.includes("[") && !name.includes("]");
}
