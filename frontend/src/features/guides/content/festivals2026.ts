// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import seedFile from "@/features/guides/content/festivals2026-seed.json";
import { MOON_SIGHTING_GUIDES } from "@/features/guides/content/moonSighting";
import {
  isHiddenFromFestivalLists,
  isRemovedGuide,
  REMOVED_GUIDES,
} from "@/features/guides/content/removedGuides";
import { redirectedGuideDestination } from "@/features/guides/content/redirectedGuides";
import {
  cityDateOverridesForFestival,
  FESTIVAL_RULE_LABELS,
  formatBlogClock,
  observeFestivalCivilDate,
  observeFestivalDate,
  pradoshClockPair,
  type FestivalId,
} from "@/features/guides/lib/observeFestivalCivilDate";
export { REMOVED_GUIDES, isRemovedGuide } from "@/features/guides/content/removedGuides";

/** Guides whose civil dates come from observeFestivalCivilDate (engine classical rules). */
const ENGINE_FESTIVAL_BY_SLUG: Record<string, FestivalId> = {
  dhanteras: "dhanteras",
  "naraka-chaturdashi": "naraka-chaturdashi",
  diwali: "diwali",
  "diwali-muhurat-2026": "diwali",
  "govardhan-puja": "govardhan-puja",
  "bhai-dooj": "bhai-dooj",
  dussehra: "dussehra",
};

export type FestivalTimingFocus = "sunrise" | "sunset" | "moonrise";

/** Per-cluster-city civil date when it differs from the Delhi headline (or London Karwa note). */
export type FestivalCityDate = {
  city: string;
  date: string;
  noting_tithi_ends_before_moonrise?: boolean;
};

export type FestivalGuide = {
  slug: string;
  title: string;
  metadataTitle: string;
  metadataDescription: string;
  shortDescription: string;
  date: string;
  tithi: string;
  city: string;
  country: string;
  sunrise: string;
  sunset: string;
  moonrise: string;
  nextSunrise?: string;
  tithiEndsAt?: string;
  muhuratHeading: string;
  soughtWindow: string;
  /** Multi-paragraph “About this festival” body; paragraphs separated by blank lines. */
  about: string;
  timingFocus: FestivalTimingFocus;
  citySlugs: readonly string[];
  /** Only cities whose civil date differs from Delhi, plus London Karwa noting row. */
  cityDates: readonly FestivalCityDate[];
  sources: { name: string; href: string }[];
};

type SeedFestival = {
  id: string;
  slug: string;
  date: string;
  tithi: string;
  cityDates?: readonly FestivalCityDate[];
};

/**
 * Seed: jyotisha spike, Delhi, MULTI_NEW_MOON_SIDEREAL_MONTH_ADHIKA_AMAANTA__CHITRA_AT_180.
 * Static commit from spike output — a scheduled regeneration job replaces festivals2026-seed.json later.
 */
const SEED_FESTIVALS = seedFile.festivals as readonly SeedFestival[];

/** Legacy public URL slugs for the four guides that already shipped with rich copy. */
const PUBLIC_SLUG_BY_SEED: Record<string, string> = {
  diwali: "diwali-muhurat-2026",
  "karwa-chauth": "karwa-chauth-2026",
  "papankusha-ekadashi": "papankusha-ekadashi-2026",
  "prabodhini-ekadashi": "prabodhini-ekadashi-2026",
};

const SEED_SLUG_BY_PUBLIC = Object.fromEntries(
  Object.entries(PUBLIC_SLUG_BY_SEED).map(([seed, pub]) => [pub, seed]),
) as Record<string, string>;

const DIWALI_CITIES = [
  "delhi",
  "mumbai",
  "kolkata",
  "bangalore",
  "london",
  "dubai",
  "singapore",
  "new-york",
] as const;

const KARWA_CITIES = [
  "delhi",
  "chandigarh",
  "jaipur",
  "lucknow",
  "mumbai",
  "london",
  "toronto",
] as const;

const EKADASHI_CITIES = [
  "delhi",
  "mumbai",
  "pune",
  "bangalore",
  "london",
  "dubai",
  "new-york",
] as const;

const DEFAULT_CITIES = DIWALI_CITIES;

const DIWALI_ABOUT = `Diwali, the festival of lights, marks the triumph of light over darkness and good over evil, and is one of the most widely celebrated festivals across Indian traditions. Depending on region and community, it commemorates Lord Rama's return to Ayodhya after defeating Ravana, the goddess Lakshmi's blessing of prosperity, or other regional stories, and is observed differently across North and South India, and among Jain and Sikh communities as well.

The festival spans several days, typically including Dhanteras, Naraka Chaturdashi (Choti Diwali), the main Diwali night (Lakshmi Puja), and Govardhan Puja or Bhai Dooj, depending on regional tradition. Homes are lit with diyas (oil lamps), rangoli patterns are drawn at entrances, and Lakshmi Puja is performed in the evening for prosperity in the year ahead. The exact date follows the lunar calendar and shifts each year because of it.`;

const KARWA_ABOUT = `Karwa Chauth is a one-day fast traditionally observed by married women for their husband's safety and long life, most widely practiced in North India. The fast begins before sunrise and continues without food or water until the moon is sighted that night, at which point the fast is broken after viewing the moon through a sieve, often alongside the husband.

The date is set by the lunar calendar, specifically the fourth day (Chaturthi) after the full moon in the Hindu month of Kartik, which is why the exact moonrise time matters for observing the fast correctly and varies by location.`;

const EKADASHI_ABOUT = `Ekadashi refers to the eleventh day of each lunar fortnight, occurring twice a month, and is observed as a fasting and prayer day in Vaishnav and broader Hindu tradition, particularly associated with devotion to Vishnu. Different Ekadashis across the year carry their own names and specific significance tied to stories from Hindu scripture.

Observance typically involves fasting (with the strictness varying by individual and tradition, from no grains to a complete fast), prayer, and avoiding certain foods and activities. Because it follows the lunar calendar, the exact date shifts each month, and this page reflects the specific Ekadashi and date shown above.`;

type GuideEnrichment = Omit<FestivalGuide, "slug" | "date" | "tithi" | "cityDates">;

/** Rich copy retained for the four guides that already shipped; date/tithi come from the seed. */
const ENRICHMENT_BY_SEED_SLUG: Record<string, GuideEnrichment> = {
  diwali: {
    title: "Diwali 2026",
    metadataTitle: "Diwali Muhurat 2026 | Inner Light",
    metadataDescription:
      "Diwali 2026 falls on Sunday 8 November. Seek Lakshmi Puja after sunset while Amavasya still holds. Local sunrise, sunset, and moonrise by city.",
    shortDescription:
      "Lakshmi Puja after sunset on Kartik Amavasya, while the tithi still holds.",
    city: "Delhi",
    country: "India",
    sunrise: "06:37:52",
    sunset: "17:31:29",
    moonrise: "05:36:32",
    tithiEndsAt: "11:28:22",
    muhuratHeading: "Lakshmi Puja after sunset",
    soughtWindow:
      "Lakshmi Puja is done in the evening after sunset while Amavasya still holds. Rule: Amavasya present during Pradosh. City cards list local sunset for each place.",
    about: DIWALI_ABOUT,
    timingFocus: "sunset",
    citySlugs: DIWALI_CITIES,
    sources: [
      {
        name: "PanchangBodh: Lakshmi Puja 2026",
        href: "https://panchangbodh.com/lakshmi-puja-muhurat",
      },
    ],
  },
  "karwa-chauth": {
    title: "Karwa Chauth 2026",
    metadataTitle: "Karwa Chauth 2026 | Inner Light",
    metadataDescription:
      "Karwa Chauth 2026 is Thursday 29 October. The fast is broken after moonrise. Local sunrise, sunset, and moonrise for Delhi, Chandigarh, London, and more.",
    shortDescription: "The fast begins before sunrise and is broken after the moon is sighted.",
    city: "Delhi",
    country: "India",
    sunrise: "06:30:36",
    sunset: "17:38:44",
    moonrise: "20:11:48",
    muhuratHeading: "Fast until moonrise",
    soughtWindow:
      "The fast begins before sunrise and is broken after the moon is sighted. Inner Light panchang for Delhi puts moonrise at 8:11 PM on 29 October 2026. Evening puja is done before that moonrise. Local moonrise for other cities is in the table below.",
    about: KARWA_ABOUT,
    timingFocus: "moonrise",
    citySlugs: KARWA_CITIES,
    sources: [
      {
        name: "Drik Panchang: Karwa Chauth",
        href: "https://www.drikpanchang.com/hindu-festivals/karwa-chauth/karwa-chauth.html",
      },
    ],
  },
  "papankusha-ekadashi": {
    title: "Papankusha Ekadashi 2026",
    metadataTitle: "Papankusha Ekadashi 2026 | Inner Light",
    metadataDescription:
      "Papankusha Ekadashi 2026 is Thursday 22 October. The fast runs from sunrise to the next sunrise. Local sunrise, sunset, and moonrise by city.",
    shortDescription: "Vaishnava fast from local sunrise on the Ashwin Shukla Ekadashi.",
    city: "Delhi",
    country: "India",
    sunrise: "06:25:55",
    sunset: "17:44:57",
    moonrise: "15:20:55",
    nextSunrise: "06:26:34",
    muhuratHeading: "Fast from sunrise",
    soughtWindow:
      "The fast is kept from local sunrise on the vrat day and broken after sunrise the next day. Inner Light panchang for Delhi puts sunrise at 6:25 AM on 22 October and 6:26 AM on 23 October. Local sunrise for other cities is in the table below.",
    about: EKADASHI_ABOUT,
    timingFocus: "sunrise",
    citySlugs: EKADASHI_CITIES,
    sources: [
      {
        name: "PanchangBodh: Papankusha Ekadashi",
        href: "https://panchangbodh.com/papankusha-ekadashi",
      },
      {
        name: "AstroSage: Papankusha Ekadashi 2026, New Delhi",
        href: "https://panchang.astrosage.com/festival/ekadashi/papankusha-ekadashi?date=2026&language=en",
      },
    ],
  },
  "prabodhini-ekadashi": {
    title: "Prabodhini Ekadashi 2026",
    metadataTitle: "Prabodhini Ekadashi 2026 | Inner Light",
    metadataDescription:
      "Prabodhini (Devutthana) Ekadashi 2026 is Friday 20 November. The fast runs from sunrise. Local sunrise, sunset, and moonrise for Delhi, Mumbai, and more.",
    shortDescription: "Devutthana: the fast from sunrise that ends Chaturmas.",
    city: "Delhi",
    country: "India",
    sunrise: "06:47:16",
    sunset: "17:25:51",
    moonrise: "14:17:40",
    nextSunrise: "06:48:03",
    tithiEndsAt: "07:16:05",
    muhuratHeading: "Fast from sunrise",
    soughtWindow:
      "The fast is kept from local sunrise on the vrat day and broken after sunrise the next day. Inner Light panchang for Delhi puts sunrise at 6:47 AM on 20 November; this tithi begins at 7:16 AM that morning, and the next sunrise is 6:48 AM on 21 November. Local sunrise for other cities is in the table below.",
    about: EKADASHI_ABOUT,
    timingFocus: "sunrise",
    citySlugs: EKADASHI_CITIES,
    sources: [
      {
        name: "Drik Panchang: Prabodhini Ekadashi",
        href: "https://www.drikpanchang.com/ekadashis/prabodhini/prabodhini-ekadashi-date-time.html",
      },
    ],
  },
};

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function publicSlugForSeed(seedSlug: string): string {
  return PUBLIC_SLUG_BY_SEED[seedSlug] ?? seedSlug;
}

function withCityDateOverrides(
  base: Omit<FestivalGuide, "cityDates">,
  entry: SeedFestival,
): FestivalGuide {
  const cityDates = entry.cityDates ?? [];
  const mergedSlugs = Array.from(new Set([...base.citySlugs, ...cityDates.map((row) => row.city)]));
  return { ...base, cityDates, citySlugs: mergedSlugs };
}

export function cityDateOverride(
  guide: Pick<FestivalGuide, "cityDates">,
  citySlug: string,
): FestivalCityDate | undefined {
  return guide.cityDates.find((row) => row.city === citySlug);
}

export function civilDateForCity(
  guide: Pick<FestivalGuide, "date" | "cityDates" | "slug">,
  citySlug: string,
): string {
  const engineId = ENGINE_FESTIVAL_BY_SLUG[guide.slug];
  if (engineId) {
    try {
      return observeFestivalDate(engineId, citySlug);
    } catch {
      // Fall through to seed overrides when a city is missing from the catalog.
    }
  }
  return cityDateOverride(guide, citySlug)?.date ?? guide.date;
}

/** Delhi moonrise on Dhanteras 2026 from DrikPanchangProvider (not the 12:00 placeholder). */
const DELHI_DHANTERAS_MOONRISE = "03:40:42";

function applyEngineCivilDates(guide: FestivalGuide): FestivalGuide {
  const engineId = ENGINE_FESTIVAL_BY_SLUG[guide.slug];
  if (!engineId) return guide;
  const delhi = observeFestivalCivilDate(engineId, "delhi");
  const cityDates = cityDateOverridesForFestival(engineId);
  const citySlugs = Array.from(
    new Set([...guide.citySlugs, ...cityDates.map((row) => row.city), "delhi"]),
  );
  const clocks =
    delhi.sunrise && delhi.sunset
      ? { sunrise: delhi.sunrise, sunset: delhi.sunset }
      : { sunrise: guide.sunrise, sunset: guide.sunset };
  const isDhanteras = engineId === "dhanteras";
  return {
    ...guide,
    date: delhi.date,
    cityDates,
    citySlugs,
    sunrise: clocks.sunrise,
    sunset: clocks.sunset,
    moonrise: isDhanteras ? DELHI_DHANTERAS_MOONRISE : guide.moonrise,
    timingFocus: isDhanteras ? "sunset" : guide.timingFocus,
    muhuratHeading: isDhanteras ? "Pradosh Kaal after sunset" : guide.muhuratHeading,
    soughtWindow: isDhanteras
      ? `Dhanteras is the civil day when Trayodashi is present during Pradosh Kaal, the 2 hour 24 minute window that begins at local sunset. In Delhi sunset is ${formatBlogClock(clocks.sunset)} and Pradosh runs ${pradoshClockPair(delhi).sunset} to ${pradoshClockPair(delhi).end}. The table below lists that window for each city. Rule used: ${delhi.rule}.`
      : `${guide.soughtWindow} Rule used: ${delhi.rule}.`,
  };
}

function engineGuideStub(
  id: FestivalId,
  tithi: string,
  timingFocus: FestivalTimingFocus,
  about: string,
): FestivalGuide {
  const delhi = observeFestivalCivilDate(id, "delhi");
  const name = id
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  const title = `${name} 2026`;
  return {
    slug: id,
    title,
    metadataTitle: `${title} | Inner Light`,
    metadataDescription: `${title} falls on ${delhi.date}. ${FESTIVAL_RULE_LABELS[id]}. Local sunrise, sunset, and moonrise by city.`,
    shortDescription: `${tithi}. ${FESTIVAL_RULE_LABELS[id]}.`,
    date: delhi.date,
    tithi,
    city: "Delhi",
    country: "India",
    sunrise: delhi.sunrise ?? "06:30:00",
    sunset: delhi.sunset ?? "18:00:00",
    moonrise: "12:00:00",
    muhuratHeading: "Observance on this civil date",
    soughtWindow: `${name} is dated per city with this rule: ${delhi.rule}. Local rise and set times are in the city cards.`,
    about,
    timingFocus,
    citySlugs: DIWALI_CITIES,
    cityDates: cityDateOverridesForFestival(id),
    sources: [],
  };
}

function guideFromSeed(entry: SeedFestival): FestivalGuide {
  const publicSlug = publicSlugForSeed(entry.slug);
  const enrichment = ENRICHMENT_BY_SEED_SLUG[entry.slug];
  if (enrichment) {
    return withCityDateOverrides(
      {
        ...enrichment,
        slug: publicSlug,
        date: entry.date,
        tithi: entry.tithi,
      },
      entry,
    );
  }

  const name = titleFromSlug(entry.slug);
  const title = `${name} 2026`;
  return withCityDateOverrides(
    {
      slug: publicSlug,
      title,
      metadataTitle: `${title} | Inner Light`,
      metadataDescription: `${title} falls on ${entry.date}. ${entry.tithi}. Delhi reference date from the Inner Light festival data, with local sunrise, sunset, and moonrise by city.`,
      shortDescription: `${entry.tithi}. Civil date confirmed for Delhi from the 2026 festival data.`,
      date: entry.date,
      tithi: entry.tithi,
      city: "Delhi",
      country: "India",
      sunrise: "06:30:00",
      sunset: "18:00:00",
      moonrise: "12:00:00",
      muhuratHeading: "Observance on this civil date",
      soughtWindow: `${name} is observed on this civil date for Delhi. City cards list local sunrise, sunset, and moonrise.`,
      about: `${name} follows the lunar calendar. This page uses the Delhi civil date from the Inner Light 2026 festival data. City cards load sunrise, sunset, and moonrise for that date at each listed location.`,
      timingFocus: "sunrise",
      citySlugs: DEFAULT_CITIES,
      sources: [],
    },
    entry,
  );
}

const ENGINE_ONLY_GUIDES: FestivalGuide[] = [
  engineGuideStub(
    "naraka-chaturdashi",
    "Krishna Chaturdashi",
    "sunrise",
    `Naraka Chaturdashi, also called Choti Diwali, is the oil-bath morning in the five-day Diwali season. The rule used on this site is that Chaturdashi must be present in the pre-sunrise abhyang snan window (from moonrise to sunrise). When that window and Lakshmi Puja Amavasya fall on the same civil day, both are listed on that date. Regional names include Roop Chaudas and Tamil Deepavali morning.`,
  ),
  engineGuideStub(
    "govardhan-puja",
    "Shukla Pratipada",
    "sunrise",
    `Govardhan Puja (Annakut) recalls Krishna lifting Mount Govardhan. The rule used on this site is that Pratipada must be present during Pratahkala, the first fifth of the day after sunrise. Some communities also keep Bali Pratipada or Gujarati New Year on this tithi; this page keeps one consistent Pratahkala rule for every city.`,
  ),
];

export const FESTIVAL_GUIDES_2026: readonly FestivalGuide[] = [
  ...SEED_FESTIVALS.map(guideFromSeed).map(applyEngineCivilDates),
  ...ENGINE_ONLY_GUIDES,
].sort((a, b) => a.date.localeCompare(b.date));

export function getFestivalGuide(slug: string): FestivalGuide | undefined {
  const normalized = PUBLIC_SLUG_BY_SEED[slug] ?? slug;
  return FESTIVAL_GUIDES_2026.find(
    (guide) => guide.slug === normalized || SEED_SLUG_BY_PUBLIC[guide.slug] === slug,
  );
}

export function requireFestivalGuide(slug: string): FestivalGuide {
  const guide = getFestivalGuide(slug);
  if (!guide) {
    throw new Error(`missing festival guide ${slug}`);
  }
  return guide;
}

export function festivalGuideHref(slug: string): string {
  const guide = getFestivalGuide(slug);
  const resolved = guide?.slug ?? slug;
  if (isRemovedGuide(resolved) || isRemovedGuide(slug)) return "/festivals";
  const blog = redirectedGuideDestination(resolved) ?? redirectedGuideDestination(slug);
  if (blog) return blog;
  return `/guides/${resolved}`;
}

export function festivalGuidesByDate(): FestivalGuide[] {
  return [...FESTIVAL_GUIDES_2026].sort((a, b) => a.date.localeCompare(b.date));
}

/** Catalog minus removed and temporary noindex guides (hub, peers, widget). */
export function publicFestivalGuidesByDate(): FestivalGuide[] {
  return festivalGuidesByDate().filter((guide) => !isHiddenFromFestivalLists(guide.slug));
}

export type FestivalHubCard = {
  slug: string;
  title: string;
  href: string;
  shortDescription: string;
  dateLabel: string;
  dateTime?: string;
  sortDate: string;
};

export function festivalHubCards(): FestivalHubCard[] {
  const tithi: FestivalHubCard[] = publicFestivalGuidesByDate().map((guide) => ({
    slug: guide.slug,
    title: guide.title,
    href: festivalGuideHref(guide.slug),
    shortDescription: guide.shortDescription,
    dateLabel: formatIsoDateForCard(guide.date),
    dateTime: guide.date,
    sortDate: guide.date,
  }));
  const sighting: FestivalHubCard[] = MOON_SIGHTING_GUIDES.map((guide) => ({
    slug: guide.slug,
    title: guide.title,
    href: festivalGuideHref(guide.slug),
    shortDescription: guide.shortDescription,
    dateLabel: watchDateLabel(guide.watchDates),
    sortDate: guide.watchDates[0] ?? "9999-12-31",
  }));
  return [...tithi, ...sighting].sort((a, b) => a.sortDate.localeCompare(b.sortDate));
}

function formatIsoDateForCard(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function watchDateLabel(dates: readonly string[]): string {
  if (dates.length === 0) return "Moon-sighting evenings";
  if (dates.length === 1) return `Evening of ${formatIsoDateForCard(dates[0])}`;
  return `Evenings of ${formatIsoDateForCard(dates[0])} – ${formatIsoDateForCard(dates[dates.length - 1])}`;
}
