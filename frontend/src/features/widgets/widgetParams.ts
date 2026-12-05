// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { isTropicalSignSlug, type TropicalSignSlug } from "@/features/daily/signSlugs";
import { site } from "@/shared/config/site";

export type WidgetTheme = "light" | "dark";

export type WidgetCampaign =
  | "moon-phase"
  | "horoscope"
  | "retrogrades"
  | "festival"
  | "compatibility"
  | "life-path";

/** Only `light` | `dark` are accepted; anything else falls back to light. */
export function parseWidgetTheme(value: string | string[] | undefined): WidgetTheme {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "dark" ? "dark" : "light";
}

/**
 * Valid tropical slug pins the sign (dropdown hidden).
 * Missing or invalid → aries with dropdown visible.
 */
export function parseWidgetSign(value: string | string[] | undefined): {
  sign: TropicalSignSlug;
  pinned: boolean;
} {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw && isTropicalSignSlug(raw)) {
    return { sign: raw, pinned: true };
  }
  return { sign: "aries", pinned: false };
}

/** Root-relative or absolute href with widget UTM params (dofollow). */
export function widgetAttributionHref(pathOrUrl: string, campaign: WidgetCampaign): string {
  const url = pathOrUrl.startsWith("http")
    ? new URL(pathOrUrl)
    : new URL(pathOrUrl, `${site.url}/`);
  url.searchParams.set("utm_source", "widget");
  url.searchParams.set("utm_medium", "embed");
  url.searchParams.set("utm_campaign", campaign);
  if (pathOrUrl.startsWith("http")) {
    return url.toString();
  }
  return `${url.pathname}${url.search}`;
}

/** Absolute credit link for the paste-embed snippet below the iframe. */
export function widgetCreditHref(absolutePageUrl: string, campaign: WidgetCampaign): string {
  const url = new URL(absolutePageUrl);
  url.searchParams.set("utm_source", "widget");
  url.searchParams.set("utm_medium", "embed");
  url.searchParams.set("utm_campaign", campaign);
  return url.toString();
}
