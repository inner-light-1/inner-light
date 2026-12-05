// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import fs from "node:fs";
import path from "node:path";
import { getContentRoot } from "@/shared/lib/contentRoot";

export type CityDepthFaq = { q: string; a: string };

export type CityDepth = {
  timezone: string;
  sunriseSunset: string;
  rahuKaal: string;
  choghadiya: string;
  howToUse: string;
  faq: CityDepthFaq[];
};

const DEPTH_DIR = path.join(getContentRoot(), "data", "panchang", "city-depth");

function loadDepth(slug: string): CityDepth | null {
  const file = path.join(DEPTH_DIR, `${slug}.json`);
  if (!fs.existsSync(file)) return null;
  try {
    const raw = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
    const parsed = JSON.parse(raw) as Partial<CityDepth>;
    if (
      typeof parsed.timezone !== "string" ||
      typeof parsed.sunriseSunset !== "string" ||
      typeof parsed.rahuKaal !== "string" ||
      typeof parsed.choghadiya !== "string" ||
      typeof parsed.howToUse !== "string" ||
      !Array.isArray(parsed.faq)
    ) {
      return null;
    }
    const howToUse = parsed.howToUse
      .trim()
      // Drop copy that promised tables before they were always present.
      .replace(/\s*The month table, next seven days table, and festival windows on this page are computed[^.]*\./gi, "")
      .replace(/\s+/g, " ")
      .trim();
    return {
      timezone: parsed.timezone.trim(),
      sunriseSunset: parsed.sunriseSunset.trim(),
      rahuKaal: parsed.rahuKaal.trim(),
      choghadiya: parsed.choghadiya.trim(),
      howToUse,
      faq: parsed.faq
        .filter(
          (item): item is CityDepthFaq =>
            Boolean(item) &&
            typeof item === "object" &&
            typeof (item as CityDepthFaq).q === "string" &&
            typeof (item as CityDepthFaq).a === "string",
        )
        .map((item) => ({ q: item.q.trim(), a: item.a.trim() }))
        .filter((item) => item.q && item.a),
    };
  } catch (error) {
    console.error(`[cityDepth] failed to load ${slug}:`, error);
    return null;
  }
}

const CACHE = new Map<string, CityDepth | null>();

export function getCityDepth(slug: string): CityDepth | null {
  if (!CACHE.has(slug)) CACHE.set(slug, loadDepth(slug));
  return CACHE.get(slug) ?? null;
}

/** Flat prose for word-floor / index checks. */
export function cityDepthProseForIndex(slug: string): string {
  const depth = getCityDepth(slug);
  if (!depth) return "";
  return [
    depth.timezone,
    depth.sunriseSunset,
    depth.rahuKaal,
    depth.choghadiya,
    depth.howToUse,
    ...depth.faq.flatMap((item) => [item.q, item.a]),
  ].join("\n");
}
