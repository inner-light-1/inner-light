// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { pageUrl } from "@/lib/seo/jsonld";
import { BRAND_ASSETS } from "@/shared/config/brandAssets";

/**
 * Static export cannot run /api/og, so every page shares one pre-rendered
 * image from public/og/ (see BRAND_ASSETS.ogImage).
 */
export const DEFAULT_OG_IMAGE_PATH = BRAND_ASSETS.ogImage.src;

/** Landscape Open Graph PNG (1200×630). Title/subtitle are ignored (static image). */
export function ogImageUrl(_title?: string, _subtitle?: string): string {
  return pageUrl(DEFAULT_OG_IMAGE_PATH);
}

/** Share-sheet image. Falls back to the same static image under static export. */
export function ogPortraitUrl(_title?: string, _subtitle?: string): string {
  return pageUrl(DEFAULT_OG_IMAGE_PATH);
}
