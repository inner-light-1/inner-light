// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { ADS_ENABLED } from "@/shared/config/ads";
import { AdSlot, type AdSlotId } from "@/shared/components/AdSlot";
import { tokens } from "@/shared/config/tokens";

type PageAdSlot = "upper" | "middle" | "lower";

const FORMAT: Record<PageAdSlot, keyof typeof tokens.ad> = {
  upper: "leaderboard",
  middle: "leaderboard",
  lower: "mediumRectangle",
};

const DEFAULT_ID: Record<PageAdSlot, AdSlotId> = {
  upper: "page-upper",
  middle: "page-middle",
  lower: "page-lower",
};

/**
 * One of the three reserved ad surfaces on a content/tool page.
 * Not for use inside forms, tables, or nav. Never place above a
 * calculator form, or between a form and its result. Slots lazy-load
 * when they near the viewport and keep a fixed height for zero CLS.
 */
export function PageAd({
  slot,
  id,
}: {
  slot: PageAdSlot;
  id?: AdSlotId | string;
}) {
  if (!ADS_ENABLED) return null;

  return (
    <div className="py-2" data-page-ad={slot}>
      <AdSlot id={id ?? DEFAULT_ID[slot]} format={FORMAT[slot]} />
    </div>
  );
}
