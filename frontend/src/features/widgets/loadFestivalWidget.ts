// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import "server-only";

import {
  festivalGuideHref,
  getFestivalGuide,
  publicFestivalGuidesByDate,
  type FestivalGuide,
} from "@/features/guides/content/festivals2026";
import { isRemovedGuide } from "@/features/guides/content/removedGuides";
import { formatSkyDateShort, todayUtcDate } from "@/features/sky/lib/today";

export type FestivalWidgetData = {
  slug: string;
  title: string;
  date: string;
  dateLabel: string;
  daysRemaining: number | null;
  href: string;
  pinned: boolean;
};

function daysBetweenUtc(fromIso: string, toIso: string): number {
  const from = Date.parse(`${fromIso}T00:00:00Z`);
  const to = Date.parse(`${toIso}T00:00:00Z`);
  return Math.round((to - from) / 86_400_000);
}

function toWidgetData(guide: FestivalGuide, today: string, pinned: boolean): FestivalWidgetData {
  const delta = daysBetweenUtc(today, guide.date);
  return {
    slug: guide.slug,
    title: guide.title,
    date: guide.date,
    dateLabel: formatSkyDateShort(guide.date),
    daysRemaining: delta >= 0 ? delta : null,
    href: festivalGuideHref(guide.slug),
    pinned,
  };
}

/**
 * Next upcoming festival from festivals2026.ts against today's UTC date.
 * ?festival=<slug> pins one; unknown slug falls back to next upcoming.
 * If nothing is upcoming, returns the last (most recent past) with no countdown.
 */
/** Every public festival, keyed by slug, so the widget can apply ?festival= in the browser. */
export function loadFestivalWidgetCatalog(): Record<string, FestivalWidgetData> {
  const today = todayUtcDate();
  const catalog: Record<string, FestivalWidgetData> = {};
  for (const guide of publicFestivalGuidesByDate()) {
    catalog[guide.slug] = toWidgetData(guide, today, true);
  }
  return catalog;
}

export function loadFestivalWidgetData(festivalParam?: string | null): FestivalWidgetData {
  const today = todayUtcDate();
  const sorted = publicFestivalGuidesByDate();

  if (festivalParam) {
    const pinned = getFestivalGuide(festivalParam);
    if (pinned && !isRemovedGuide(pinned.slug)) return toWidgetData(pinned, today, true);
  }

  const upcoming = sorted.filter((guide) => guide.date >= today);
  if (upcoming.length > 0) {
    return toWidgetData(upcoming[0], today, false);
  }

  const last = sorted[sorted.length - 1];
  return toWidgetData(last, today, false);
}
