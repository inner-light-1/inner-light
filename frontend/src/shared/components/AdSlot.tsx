// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { ADS_ENABLED } from "@/shared/config/ads";
import { LazyAdFrame } from "@/shared/components/LazyAdFrame";
import { tokens } from "@/shared/config/tokens";

export type AdFormat = keyof typeof tokens.ad;

/** Stable placement ids used in PageAd / ArticleLayout. */
export type AdSlotId =
  | "home-upper"
  | "home-middle"
  | "home-lower"
  | "article-after-answer"
  | "article-mid"
  | "article-before-faq"
  | "calculator-after-result"
  | "horoscope-after-reading"
  | "page-upper"
  | "page-middle"
  | "page-lower";

type AdSlotProps = {
  /** Placement id for reporting / future AdSense mapping (no live unit ids until ads on). */
  id?: AdSlotId | string;
  format: AdFormat;
  label?: string;
};

/**
 * Reserved ad surface with a fixed height so the slot cannot collapse and
 * shift layout when a script later fills it. Creatives mount only when the
 * slot nears the viewport.
 *
 * When NEXT_PUBLIC_ADS_ENABLED is not "true", this renders nothing — no
 * hidden placeholder and no spacer — so parent flex gaps collapse.
 *
 * Do not place above a calculator form, or between a form and its result.
 */
export function AdSlot({ id, format, label = "Advertisement" }: AdSlotProps) {
  if (!ADS_ENABLED) {
    return null;
  }

  const { width, height } = tokens.ad[format];
  const frameClassName = format === "leaderboard" ? "w-full" : undefined;
  const frameStyle =
    format === "leaderboard" ? { maxWidth: width, width: "100%" as const } : { width };

  return (
    <LazyAdFrame
      width={width}
      height={height}
      frameClassName={frameClassName}
      frameStyle={frameStyle}
      label={label}
      slotId={id ?? format}
    />
  );
}
