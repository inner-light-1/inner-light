// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { BRAND_ASSETS } from "@/shared/config/brandAssets";

function trimSlash(value: string): string {
  return value.replace(/\/$/, "");
}

/**
 * Public origin for canonical URLs, sitemap, and robots.
 * Set NEXT_PUBLIC_SITE_URL to the live https origin in production so these
 * never resolve to localhost.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return trimSlash(explicit);

  // Cloudflare Pages / Workers Builds custom-domain hint (host or full origin).
  const cloudflareUrl = process.env.CF_PAGES_URL?.trim();
  if (cloudflareUrl) {
    const host = trimSlash(cloudflareUrl);
    return host.startsWith("http") ? host : `https://${host}`;
  }

  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProduction) {
    const host = trimSlash(vercelProduction);
    return host.startsWith("http") ? host : `https://${host}`;
  }

  return "http://localhost:3000";
}

export const site = {
  name: "Inner Light",
  description:
    "A calm reference for Vedic and Western astrology and numerology, with birth charts, panchang, choghadiya, and name-and-date calculations.",
  url: resolveSiteUrl(),
  themeColor: "#994522",
  backgroundColor: "#fdf8f6",
  /** Full wordmark from BRAND_ASSETS — never stretch. */
  logo: {
    src: BRAND_ASSETS.logo.src,
    width: BRAND_ASSETS.logo.width,
    height: BRAND_ASSETS.logo.height,
    alt: "Inner Light",
  },
} as const;
