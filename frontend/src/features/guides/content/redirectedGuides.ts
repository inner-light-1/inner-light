// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import redirectedGuidesJson from "@/features/guides/content/redirected-guides.json";

/**
 * Festival guide slugs that 301 to a blog post covering the same festival.
 * Keep markdown under data/festivals for optional restore; hub and sitemap use the blog URL.
 */
export const REDIRECTED_GUIDES = redirectedGuidesJson as Readonly<Record<string, string>>;

const REDIRECTED_SLUGS = new Set(Object.keys(REDIRECTED_GUIDES));

export function isRedirectedGuide(slug: string): boolean {
  return REDIRECTED_SLUGS.has(slug);
}

/** Blog (or other) destination for a redirected guide slug. */
export function redirectedGuideDestination(slug: string): string | undefined {
  return REDIRECTED_GUIDES[slug];
}
