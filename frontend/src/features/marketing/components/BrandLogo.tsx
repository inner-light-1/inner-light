// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { BRAND_ASSETS } from "@/shared/config/brandAssets";
import { site } from "@/shared/config/site";

type BrandLogoProps = {
  className?: string;
  priority?: boolean;
};

/**
 * Header/footer mark. Height comes from `className`; width stays `auto`.
 * This is a display-sized crop of the wordmark. The full wordmark in `site.logo`
 * stays on social cards only — preloading it blocked the homepage hero text.
 */
const MARK = BRAND_ASSETS.mark;

export function BrandLogo({ className, priority = false }: BrandLogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={MARK.src}
      alt={site.logo.alt}
      width={MARK.width}
      height={MARK.height}
      decoding="async"
      fetchPriority={priority ? "high" : "low"}
      draggable={false}
      className={`w-auto object-contain object-left ${className ?? ""}`}
    />
  );
}
