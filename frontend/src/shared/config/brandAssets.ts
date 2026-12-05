// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Brand files served from public/. This repository ships placeholder artwork;
 * the production version of this module and the real files come from the
 * private content package (scripts/apply-private-content.mjs).
 */
export const BRAND_ASSETS = {
  /** Full wordmark used on social cards and JSON-LD. */
  logo: { src: "/brand/placeholder-logo.svg", width: 320, height: 80 },
  /** Header/footer mark. */
  mark: { src: "/brand/placeholder-mark.svg", width: 64, height: 64 },
  /** Static Open Graph image (static export cannot render /api/og). */
  ogImage: { src: "/og/default.svg", width: 1200, height: 630 },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [] as { url: string; sizes?: string; type?: string }[],
  },
  manifest: "/site.webmanifest",
} as const;
