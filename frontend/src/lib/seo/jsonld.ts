import { site } from "@/shared/config/site";
import { BRAND_ASSETS } from "@/shared/config/brandAssets";
import { AUTHOR_ABOUT_PATH, AUTHOR_BIO, AUTHOR_NAME } from "@/shared/config/author";
import {
  BRAND_ORG_DESCRIPTION,
  BRAND_SOCIAL_SAME_AS,
} from "@/shared/config/brandSocial";

export type JsonLdNode = Record<string, unknown>;

export type FaqItem = {
  question: string;
  answer: string;
};

export function pageUrl(path: string): string {
  if (!path || path === "/") return site.url;
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export function jsonLdDocument(nodes: JsonLdNode[]): JsonLdNode {
  if (nodes.length === 1) {
    return { "@context": "https://schema.org", ...nodes[0] };
  }
  return { "@context": "https://schema.org", "@graph": nodes };
}

export function organizationJsonLd(): JsonLdNode {
  return {
    "@type": "Organization",
    name: site.name,
    url: site.url,
    description: BRAND_ORG_DESCRIPTION,
    logo: pageUrl(site.logo.src),
    image: pageUrl(site.logo.src),
    sameAs: [...BRAND_SOCIAL_SAME_AS],
  };
}

/** Site author — one Person entity linking to the author page. */
export function personJsonLd(): JsonLdNode {
  return {
    "@type": "Person",
    name: AUTHOR_NAME,
    url: pageUrl(AUTHOR_ABOUT_PATH),
    description: AUTHOR_BIO,
    jobTitle: "Software engineer",
    worksFor: organizationJsonLd(),
    // Brand profiles only — not personal social accounts.
    sameAs: [...BRAND_SOCIAL_SAME_AS],
  };
}

/**
 * Calculator / tool pages. WebApplication is a SoftwareApplication subtype
 * and is the type Google documents for browser-based tools.
 *
 * Google's Software App rich result also requires aggregateRating or review.
 * Those are omitted on purpose: there are no genuine public ratings to cite.
 */
export function webApplicationJsonLd(input: {
  name: string;
  description: string;
  url: string;
}): JsonLdNode {
  return {
    "@type": "WebApplication",
    name: input.name,
    url: input.url,
    description: input.description,
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires a JavaScript-enabled browser",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
    publisher: organizationJsonLd(),
  };
}

export function faqPageJsonLd(questions: FaqItem[]): JsonLdNode {
  return {
    "@type": "FAQPage",
    mainEntity: questions.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function articleJsonLd(input: {
  headline: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified?: string;
  type?: "Article" | "BlogPosting";
  image?: string;
}): JsonLdNode {
  const published = input.datePublished;
  return {
    "@type": input.type ?? "Article",
    headline: input.headline,
    description: input.description,
    url: input.url,
    image: input.image ?? pageUrl(BRAND_ASSETS.ogImage.src),
    mainEntityOfPage: { "@type": "WebPage", "@id": input.url },
    datePublished: published,
    dateModified: input.dateModified ?? published,
    author: {
      "@type": "Person",
      name: AUTHOR_NAME,
      url: pageUrl(AUTHOR_ABOUT_PATH),
    },
    publisher: organizationJsonLd(),
  };
}

/** BreadcrumbList for non-home pages. Pass crumbs in order from home → current. */
export function breadcrumbListJsonLd(
  crumbs: { name: string; path: string }[],
): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: pageUrl(crumb.path),
    })),
  };
}

export function webSiteJsonLd(): JsonLdNode {
  return {
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    description: site.description,
    image: pageUrl(site.logo.src),
    sameAs: [...BRAND_SOCIAL_SAME_AS],
    publisher: organizationJsonLd(),
  };
}

export function itemListJsonLd(input: {
  name: string;
  description: string;
  url: string;
  items: { name: string; url: string }[];
}): JsonLdNode {
  return {
    "@type": "ItemList",
    name: input.name,
    description: input.description,
    url: input.url,
    numberOfItems: input.items.length,
    itemListElement: input.items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: item.url,
      item: item.url,
    })),
  };
}

/**
 * Daily panchang / choghadiya city pages.
 *
 * Google Event markup is for concerts, classes, and other attendance-based
 * listings (unique URL, startDate, location as a venue). A civil-day almanac
 * is not that: it is a calculated timing table for a place. Dataset is the
 * type Google currently documents for named, dated, place-scoped observations
 * (name + description required; temporalCoverage / spatialCoverage recommended).
 */
export function almanacDatasetJsonLd(input: {
  name: string;
  description: string;
  url: string;
  date: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  variables: string[];
}): JsonLdNode {
  const description = input.description.trim();
  if (description.length < 50 || description.length > 5000) {
    throw new Error(
      `Dataset description must be 50–5000 characters (got ${description.length}).`,
    );
  }
  return {
    "@type": "Dataset",
    name: input.name,
    description,
    url: input.url,
    license: pageUrl("/data-usage"),
    isAccessibleForFree: true,
    creator: organizationJsonLd(),
    publisher: organizationJsonLd(),
    temporalCoverage: input.date,
    spatialCoverage: {
      "@type": "Place",
      name: `${input.city}, ${input.country}`,
      geo: {
        "@type": "GeoCoordinates",
        latitude: input.latitude,
        longitude: input.longitude,
      },
    },
    variableMeasured: input.variables,
  };
}

export function birthChartJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes = [
    webApplicationJsonLd({
      name: `${site.name} Vedic Birth Chart (Kundli)`,
      url: pageUrl("/astrology/birth-chart"),
      description:
        "Calculate a Vedic Birth Chart (Kundli) from a birth date, time, and place: D1 chart, planetary positions, houses, and current dasha.",
    }),
  ];
  if (faq?.length) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function westernNatalJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes = [
    webApplicationJsonLd({
      name: `${site.name} Natal Chart`,
      url: pageUrl("/astrology/western-natal-chart"),
      description:
        "Calculate a Natal Chart from date, time, and place: the classic Western zodiac (Sun, Moon, rising sign, houses, and major aspects).",
    }),
  ];
  if (faq?.length) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function navamshaJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes = [
    webApplicationJsonLd({
      name: `${site.name} Navamsha Chart`,
      url: pageUrl("/astrology/navamsha-chart"),
      description:
        "Navamsha (D9) chart from a birth date, time, and place: sign-only D9 placements with the D1 Kundli for comparison.",
    }),
  ];
  if (faq?.length) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function moonSignJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes = [
    webApplicationJsonLd({
      name: `${site.name} Moon Sign Calculator`,
      url: pageUrl("/astrology/moon-sign-calculator"),
      description:
        "Moon sign and Nakshatra from a birth date, time, and place: sidereal Moon from the Vedic Kundli, with the tropical Moon for comparison.",
    }),
  ];
  if (faq?.length) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function sunSignJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes = [
    webApplicationJsonLd({
      name: `${site.name} Sun Sign Calculator`,
      url: pageUrl("/astrology/sun-sign-calculator"),
      description:
        "Sun sign from a birth date, time, and place: tropical Sun from the Western natal chart, with the sidereal Vedic Sun for comparison.",
    }),
  ];
  if (faq?.length) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function ascendantJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes = [
    webApplicationJsonLd({
      name: `${site.name} Ascendant Calculator — Rising Sign & Lagna`,
      url: pageUrl("/astrology/ascendant-calculator"),
      description:
        "Compute Ascendant (Rising sign / Lagna) from birth date, time, and place: sidereal time, tropical vs Vedic naming, latitude timing, and accuracy limits.",
    }),
  ];
  if (faq?.length) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function lifePathJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes = [
    webApplicationJsonLd({
      name: `${site.name} Life Path Calculator`,
      url: pageUrl("/numerology/life-path-calculator"),
      description:
        "Life Path number (Bhagyank) from the birth date: digit sum of the full date, with master numbers 11, 22, and 33 kept when they appear.",
    }),
  ];
  if (faq?.length) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function rahuKaalJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes = [
    webApplicationJsonLd({
      name: `${site.name} Rahu Kaal`,
      url: pageUrl("/panchang/rahu-kaal"),
      description:
        "Rahu Kaal (Rahu Kala) for a date and place: the inauspicious weekday window from the daily Panchang.",
    }),
  ];
  if (faq?.length) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function abhijitMuhurtaJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes = [
    webApplicationJsonLd({
      name: `${site.name} Abhijit Muhurta`,
      url: pageUrl("/panchang/abhijit-muhurta"),
      description:
        "Abhijit Muhurta for a date and place: the midday auspicious window from the daily Panchang.",
    }),
  ];
  if (faq?.length) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function synastryJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes = [
    webApplicationJsonLd({
      name: `${site.name} Synastry`,
      url: pageUrl("/astrology/synastry"),
      description:
        "Western aspects plus Ashta Koota Guna Milan, Mangal Dosha from each kundli, and both D1 Vedic charts.",
    }),
  ];
  if (faq?.length) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function dashaJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes = [
    webApplicationJsonLd({
      name: `${site.name} Vimshottari Dasha`,
      url: pageUrl("/astrology/dasha"),
      description:
        "120-year Vimshottari Dasha from a birth date, time, and place: Mahadasha, Antardasha, and Pratyantardasha counted from the natal Moon.",
    }),
  ];
  if (faq?.length) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function numerologyJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes = [
    webApplicationJsonLd({
      name: `${site.name} Numerology`,
      url: pageUrl("/numerology"),
      description:
        "Pythagorean or Chaldean numerology from a name and dates: birth-day number, life path, destiny, soul urge, personality, maturity, karmic lessons, hidden passion, pinnacles, challenges, Lo Shu grid, and personal cycles.",
    }),
  ];
  if (faq?.length) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function panchangJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes = [
    webApplicationJsonLd({
      name: `${site.name} Panchang`,
      url: pageUrl("/panchang"),
      description:
        "Daily Vedic panchang: tithi, nakshatra, yoga, karana, and vaara for a date and place.",
    }),
  ];
  if (faq?.length) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function choghadiyaJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes = [
    webApplicationJsonLd({
      name: `${site.name} Choghadiya`,
      url: pageUrl("/panchang/choghadiya"),
      description: "Day and night choghadiya windows for a date and place.",
    }),
  ];
  if (faq?.length) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function panchangCityJsonLd(input: {
  city: string;
  country: string;
  slug: string;
  date: string;
  latitude: number;
  longitude: number;
  description: string;
  faq: FaqItem[];
  path: string;
}): JsonLdNode {
  const url = pageUrl(input.path);
  return jsonLdDocument([
    almanacDatasetJsonLd({
      name: `Panchang for ${input.city}, ${input.country} on ${input.date}`,
      description: input.description,
      url,
      date: input.date,
      city: input.city,
      country: input.country,
      latitude: input.latitude,
      longitude: input.longitude,
      variables: ["tithi", "nakshatra", "yoga", "karana", "vaara", "sunrise", "sunset"],
    }),
    faqPageJsonLd(input.faq),
  ]);
}

export function choghadiyaCityJsonLd(input: {
  city: string;
  country: string;
  slug: string;
  date: string;
  latitude: number;
  longitude: number;
  description: string;
  faq: FaqItem[];
  path: string;
}): JsonLdNode {
  const url = pageUrl(input.path);
  return jsonLdDocument([
    almanacDatasetJsonLd({
      name: `Choghadiya for ${input.city}, ${input.country} on ${input.date}`,
      description: input.description,
      url,
      date: input.date,
      city: input.city,
      country: input.country,
      latitude: input.latitude,
      longitude: input.longitude,
      variables: ["choghadiya period name", "start", "end", "session"],
    }),
    faqPageJsonLd(input.faq),
  ]);
}

export function cityIndexJsonLd(input: {
  name: string;
  description: string;
  path: string;
  items: { name: string; url: string }[];
  faq?: FaqItem[];
}): JsonLdNode {
  const nodes: JsonLdNode[] = [
    itemListJsonLd({
      name: input.name,
      description: input.description,
      url: pageUrl(input.path),
      items: input.items,
    }),
  ];
  if (input.faq && input.faq.length > 0) nodes.push(faqPageJsonLd(input.faq));
  return jsonLdDocument(nodes);
}

export function homeJsonLd(faq?: FaqItem[]): JsonLdNode {
  const nodes: JsonLdNode[] = [webSiteJsonLd(), organizationJsonLd()];
  if (faq && faq.length > 0) nodes.push(faqPageJsonLd(faq));
  return jsonLdDocument(nodes);
}

export function festivalArticleJsonLd(input: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
}): JsonLdNode {
  return jsonLdDocument([
    articleJsonLd({
      headline: input.headline,
      description: input.description,
      url: pageUrl(input.path),
      datePublished: input.datePublished,
    }),
  ]);
}

/** Festival observance as a dated Event (guide pages only — not the /festivals index). */
export function festivalEventJsonLd(input: {
  name: string;
  description: string;
  path: string;
  /** ISO date or datetime for the confirmed civil observance / sought moment. */
  startDate: string;
  city: string;
  country: string;
}): JsonLdNode {
  return {
    "@type": "Event",
    name: input.name,
    description: input.description,
    url: pageUrl(input.path),
    startDate: input.startDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: `${input.city}, ${input.country}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: input.city,
        addressCountry: input.country,
      },
    },
    organizer: organizationJsonLd(),
  };
}

export function transitCalendarJsonLd(datePublished: string): JsonLdNode {
  const description =
    "Planetary stations (retrograde and direct) and moon phases for 2026-2028 with UTC times, sign, and degree from the Inner Light sky catalog.";
  return jsonLdDocument([
    webApplicationJsonLd({
      name: `${site.name} Planetary transit calendar (2026-2028)`,
      url: pageUrl("/astrology/transit-calendar"),
      description,
    }),
    articleJsonLd({
      headline: "Planetary transit calendar 2026-2028",
      description,
      url: pageUrl("/astrology/transit-calendar"),
      datePublished,
      dateModified: datePublished,
    }),
  ]);
}

export function calendar2027JsonLd(datePublished: string): JsonLdNode {
  const description =
    "2027 planetary stations, new and full moons, eclipses, equinoxes, solstices, and festival dates with UTC, US Eastern, US Pacific, UK, and Australia Eastern times.";
  return jsonLdDocument([
    webApplicationJsonLd({
      name: `${site.name} Astrology calendar 2027`,
      url: pageUrl("/astrology/2027-calendar"),
      description,
    }),
    articleJsonLd({
      headline: "Astrology calendar 2027",
      description,
      url: pageUrl("/astrology/2027-calendar"),
      datePublished,
      dateModified: datePublished,
    }),
  ]);
}

export function festivalGuideJsonLd(input: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  startDate: string;
  city: string;
  country: string;
}): JsonLdNode {
  return jsonLdDocument([
    articleJsonLd({
      headline: input.headline,
      description: input.description,
      url: pageUrl(input.path),
      datePublished: input.datePublished,
    }),
    festivalEventJsonLd({
      name: input.headline,
      description: input.description,
      path: input.path,
      startDate: input.startDate,
      city: input.city,
      country: input.country,
    }),
  ]);
}
