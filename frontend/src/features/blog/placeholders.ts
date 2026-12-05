// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/** Format demos that stay routable for authors but are not indexed as articles. */
const PLACEHOLDER_SLUGS = new Set(["example"]);

export function isPlaceholderBlogPost(slug: string): boolean {
  return PLACEHOLDER_SLUGS.has(slug);
}
