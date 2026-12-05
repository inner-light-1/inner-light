// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Festival name-drops for the Panchang day story.
 * Name a festival only when the limb tithi, paksha, and lunar month align
 * with a known observance, checked against site festival civil dates.
 */

import {
  civilDateForCity,
  getFestivalGuide,
  type FestivalGuide,
} from "@/features/guides/content/festivals2026";
import {
  observeFestivalDate,
  type FestivalId,
} from "@/features/guides/lib/observeFestivalCivilDate";

export type Paksha = "shukla" | "krishna";

export type TithiFestivalContext = {
  date: string;
  tithiIndex: number;
  tithiName: string;
  /** Almanac city slug when known; falls back to Delhi seed dates. */
  citySlug?: string;
};

type LunarMonth =
  | "chaitra"
  | "vaishakha"
  | "jyeshtha"
  | "ashadha"
  | "shravana"
  | "bhadrapada"
  | "ashwin"
  | "kartika"
  | "margashirsha"
  | "pausha"
  | "magha"
  | "phalguna";

type FestivalRule = {
  /** Stable id for tests. */
  id: string;
  lunarMonth: LunarMonth;
  paksha: Paksha | null;
  /** Limb tithi names that may name this festival (lowercase keys). */
  tithiKeys: readonly string[];
  /** Seed / guide slug used for civil-date and window checks. */
  seedSlug: string;
  /**
   * exact: city civil date equals the guide date.
   * sharad-navratri: date falls from Navratri start through Dussehra (Ashwin Shukla).
   * chaitra-shukla-near-rama: Shukla Navami in the bright fortnight of Ram Navami.
   */
  match: "exact" | "sharad-navratri" | "chaitra-shukla-near-rama";
  sentence: (ctx: { dussehraFollows: boolean }) => string;
};

function keyOf(name: string): string {
  return name.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

/** Tithi index 1–30: 1–15 Shukla, 16–30 Krishna (same cycle as the calc engine). */
export function pakshaForTithiIndex(index: number): Paksha {
  const n = ((index - 1) % 30 + 30) % 30;
  return n < 15 ? "shukla" : "krishna";
}

function guideBySeed(seedSlug: string): FestivalGuide | undefined {
  return getFestivalGuide(seedSlug);
}

const ENGINE_SEED_TO_ID: Record<string, FestivalId> = {
  dhanteras: "dhanteras",
  diwali: "diwali",
  "diwali-muhurat-2026": "diwali",
  "bhai-dooj": "bhai-dooj",
  dussehra: "dussehra",
  "naraka-chaturdashi": "naraka-chaturdashi",
  "govardhan-puja": "govardhan-puja",
};

function cityDate(guide: FestivalGuide, citySlug: string | undefined): string {
  const slug = citySlug?.trim() || "delhi";
  const engineId = ENGINE_SEED_TO_ID[guide.slug] ?? ENGINE_SEED_TO_ID[guide.slug.replace(/-2026$/, "")];
  if (engineId) {
    try {
      return observeFestivalDate(engineId, slug);
    } catch {
      // Fall through.
    }
  }
  return civilDateForCity(guide, slug);
}

function addIsoDays(iso: string, delta: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const utc = Date.UTC(y, m - 1, d + delta);
  const dt = new Date(utc);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function dateInInclusiveRange(date: string, start: string, end: string): boolean {
  return date >= start && date <= end;
}

/**
 * Rules: lunar month + paksha + tithi must match. Civil dates come from site festival data.
 * Copy: plain text, no em dashes, no apostrophes.
 */
const FESTIVAL_RULES: readonly FestivalRule[] = [
  {
    id: "rama-navami",
    lunarMonth: "chaitra",
    paksha: "shukla",
    tithiKeys: ["navami"],
    seedSlug: "ram-navami",
    match: "chaitra-shukla-near-rama",
    sentence: () =>
      "This Chaitra Shukla Navami is Rama Navami in the lunar calendar used on this site.",
  },
  {
    id: "maha-navami",
    lunarMonth: "ashwin",
    paksha: "shukla",
    tithiKeys: ["navami"],
    seedSlug: "navratri-end",
    match: "sharad-navratri",
    sentence: ({ dussehraFollows }) =>
      dussehraFollows
        ? "This Ashwin Shukla Navami during Sharad Navratri is Maha Navami. Dussehra follows on the next bright Dashami in the site festival data."
        : "This Ashwin Shukla Navami during Sharad Navratri is Maha Navami.",
  },
  {
    id: "dussehra",
    lunarMonth: "ashwin",
    paksha: "shukla",
    tithiKeys: ["dashami"],
    seedSlug: "dussehra",
    match: "exact",
    sentence: () =>
      "This Ashwin Shukla Dashami is Vijayadashami, also called Dussehra, in the site festival data.",
  },
  {
    id: "durga-ashtami",
    lunarMonth: "ashwin",
    paksha: "shukla",
    tithiKeys: ["ashtami"],
    seedSlug: "navratri-end",
    match: "sharad-navratri",
    sentence: () =>
      "This Ashwin Shukla Ashtami falls in Sharad Navratri and is kept as Durga Ashtami.",
  },
  {
    id: "janmashtami",
    lunarMonth: "bhadrapada",
    paksha: "krishna",
    tithiKeys: ["ashtami"],
    seedSlug: "janmashtami",
    match: "exact",
    sentence: () =>
      "This Krishna Ashtami is Janmashtami in the site festival data.",
  },
  {
    id: "ganesh-chaturthi",
    lunarMonth: "bhadrapada",
    paksha: "shukla",
    tithiKeys: ["chaturthi", "tritiya"],
    seedSlug: "ganesh-chaturthi",
    match: "exact",
    sentence: () =>
      "This bright fortnight day is Ganesh Chaturthi in the site festival data for Bhadrapada.",
  },
  {
    id: "maha-shivaratri",
    lunarMonth: "magha",
    paksha: "krishna",
    tithiKeys: ["trayodashi"],
    seedSlug: "maha-shivaratri",
    match: "exact",
    sentence: () =>
      "This Krishna Trayodashi is Maha Shivaratri in the site festival data.",
  },
  {
    id: "karwa-chauth",
    lunarMonth: "kartika",
    paksha: "krishna",
    tithiKeys: ["chaturthi"],
    seedSlug: "karwa-chauth",
    match: "exact",
    sentence: () =>
      "This Krishna Chaturthi is Karwa Chauth in the site festival data.",
  },
  {
    id: "holi",
    lunarMonth: "phalguna",
    paksha: null,
    tithiKeys: ["purnima"],
    seedSlug: "holi",
    match: "exact",
    sentence: () => "This Purnima is Holi in the site festival data.",
  },
  {
    id: "raksha-bandhan",
    lunarMonth: "shravana",
    paksha: null,
    tithiKeys: ["purnima"],
    seedSlug: "raksha-bandhan",
    match: "exact",
    sentence: () => "This Purnima is Raksha Bandhan in the site festival data.",
  },
  {
    id: "guru-purnima",
    lunarMonth: "ashadha",
    paksha: null,
    tithiKeys: ["purnima"],
    seedSlug: "guru-purnima",
    match: "exact",
    sentence: () => "This Purnima is Guru Purnima in the site festival data.",
  },
  {
    id: "buddha-purnima",
    lunarMonth: "vaishakha",
    paksha: null,
    tithiKeys: ["purnima"],
    seedSlug: "buddha-purnima",
    match: "exact",
    sentence: () => "This Purnima is Buddha Purnima in the site festival data.",
  },
  {
    id: "diwali",
    lunarMonth: "kartika",
    paksha: "krishna",
    tithiKeys: ["amavasya"],
    seedSlug: "diwali",
    match: "exact",
    sentence: () =>
      "This Amavasya is Diwali Lakshmi Puja in the site festival data for Kartika.",
  },
  {
    id: "naraka-chaturdashi",
    lunarMonth: "kartika",
    paksha: "krishna",
    tithiKeys: ["chaturdashi"],
    seedSlug: "naraka-chaturdashi",
    match: "exact",
    sentence: () =>
      "This Krishna Chaturdashi is Naraka Chaturdashi (Choti Diwali) in the site festival data.",
  },
  {
    id: "dhanteras",
    lunarMonth: "kartika",
    paksha: "krishna",
    tithiKeys: ["trayodashi"],
    seedSlug: "dhanteras",
    match: "exact",
    sentence: () =>
      "This Krishna Trayodashi is Dhanteras in the site festival data.",
  },
  {
    id: "govardhan-puja",
    lunarMonth: "kartika",
    paksha: "shukla",
    tithiKeys: ["prathama", "pratipada"],
    seedSlug: "govardhan-puja",
    match: "exact",
    sentence: () =>
      "This Shukla Pratipada is Govardhan Puja in the site festival data.",
  },
  {
    id: "bhai-dooj",
    lunarMonth: "kartika",
    paksha: "shukla",
    tithiKeys: ["dwitiya"],
    seedSlug: "bhai-dooj",
    match: "exact",
    sentence: () => "This Shukla Dwitiya is Bhai Dooj in the site festival data.",
  },
];

function ruleMatchesDate(
  rule: FestivalRule,
  date: string,
  citySlug: string | undefined,
): boolean {
  const anchor = guideBySeed(rule.seedSlug);
  if (!anchor) return false;

  if (rule.match === "exact") {
    return cityDate(anchor, citySlug) === date;
  }

  if (rule.match === "sharad-navratri") {
    const start = guideBySeed("navratri-start");
    const end = guideBySeed("dussehra") ?? guideBySeed("navratri-end");
    if (!start || !end) return false;
    const startDate = cityDate(start, citySlug);
    const endDate = cityDate(end, citySlug);
    return dateInInclusiveRange(date, startDate, endDate);
  }

  if (rule.match === "chaitra-shukla-near-rama") {
    // Bright fortnight around the Ram Navami seed date (Chaitra Shukla).
    const ramaDate = cityDate(anchor, citySlug);
    const fortnightStart = addIsoDays(ramaDate, -8);
    const fortnightEnd = addIsoDays(ramaDate, 6);
    return dateInInclusiveRange(date, fortnightStart, fortnightEnd);
  }

  return false;
}

function dussehraFollowsAfter(date: string, citySlug: string | undefined): boolean {
  const dussehra = guideBySeed("dussehra");
  if (!dussehra) return false;
  return cityDate(dussehra, citySlug) > date;
}

/**
 * Extra sentence naming a festival when month, paksha, and tithi match.
 * Returns empty string when no festival should be named.
 */
export function tithiFestivalSentence(ctx: TithiFestivalContext): string {
  const tithiKey = keyOf(ctx.tithiName);
  const paksha = pakshaForTithiIndex(ctx.tithiIndex);

  for (const rule of FESTIVAL_RULES) {
    if (!rule.tithiKeys.includes(tithiKey)) continue;
    if (rule.paksha != null && rule.paksha !== paksha) continue;
    if (!ruleMatchesDate(rule, ctx.date, ctx.citySlug)) continue;
    return rule.sentence({
      dussehraFollows: dussehraFollowsAfter(ctx.date, ctx.citySlug),
    });
  }

  return "";
}
