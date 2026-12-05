// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import removedGuidesJson from "@/features/guides/content/removed-guides.json";
import { isRedirectedGuide } from "@/features/guides/content/redirectedGuides";

/**
 * Festival guide slugs hidden for the rest of the year (past observances).
 * Remove a slug from removed-guides.json to restore the guide next year.
 * Data and components stay in place.
 */
export const REMOVED_GUIDES = removedGuidesJson as readonly string[];

const REMOVED_GUIDE_SET = new Set<string>(REMOVED_GUIDES);

/** Live but not indexed until rewritten. */
export const NOINDEX_GUIDES = ["vaishnava-prabodhini-ekadashi", "eid-al-fitr-2027"] as const;

const NOINDEX_GUIDE_SET = new Set<string>(NOINDEX_GUIDES);

export function isRemovedGuide(slug: string): boolean {
  return REMOVED_GUIDE_SET.has(slug);
}

export function isNoindexGuide(slug: string): boolean {
  return NOINDEX_GUIDE_SET.has(slug);
}

/** Guides that should not appear in hub, sitemap, or peer links. */
export function isHiddenFromFestivalLists(slug: string): boolean {
  return isRemovedGuide(slug) || isNoindexGuide(slug) || isRedirectedGuide(slug);
}
