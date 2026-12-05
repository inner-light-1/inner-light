// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

// SAMPLE MODULE: long prose strings are placeholders in the public AGPL source.
// Production overlays the original from the private content package (src-content/).
import { ALMANAC_CITIES, type AlmanacCity } from "./cities";

export type AlmanacTool = "Panchang" | "Choghadiya";

export type CityPageCopy = {
  blurb: string;
  fact: string;
};

export type CityFactKind = "peer" | "meridian-on" | "meridian-skew" | "zone-only";

type BlurbCtx = {
  tool: AlmanacTool;
  name: string;
  country: string;
  coords: string;
};

/**
 * Distinct sentence structures for the city-page intro. Assigned per city by a
 * stable hash of the city name (not rebuild-random). Choghadiya pages reuse
 * the same structure with the tool word swapped.
 */
export const CITY_BLURB_TEMPLATES: ReadonlyArray<(ctx: BlurbCtx) => string> = [
  ({ tool, name, country }) =>
    `Sample copy ${tool} ${name} ${country}.`,
  ({ tool, name, coords }) =>
    `Sample copy ${tool} ${name} ${coords}.`,
  ({ tool, name, country }) =>
    `Sample copy ${tool} ${name} ${country}.`,
  ({ tool, name }) =>
    `Sample copy ${name} ${tool}.`,
  ({ tool, name }) =>
    `Sample copy ${name} ${tool}.`,
  ({ tool, name, coords }) =>
    `Sample copy ${name} ${coords} ${tool}.`,
  ({ tool, name, country }) =>
    `Sample copy ${tool} ${name} ${country}.`,
  ({ tool, name, country, coords }) =>
    `Sample copy ${tool} ${name} ${country} ${coords}.`,
  ({ tool, name, coords }) =>
    `Sample copy ${name} ${coords} ${tool}.`,
  ({ tool, name, coords }) =>
    `Sample copy ${tool} ${name} ${coords}.`,
  ({ tool, name, country }) =>
    `Sample copy ${country} ${name} ${tool}.`,
  ({ tool, name, coords }) =>
    `Sample copy ${tool} ${name} ${coords}.`,
  ({ tool, name, country }) =>
    `Sample copy ${name} ${country}.`,
  ({ tool, name }) =>
    `Sample copy ${name} ${tool}.`,
  ({ tool, name, coords }) =>
    `Sample copy ${name} ${coords} ${tool}.`,
  ({ tool, name, country }) =>
    `Sample copy ${name} ${country} ${tool}.`,
];

/** Civil-time standard meridians (15° per hour; IST is 82.5°E for UTC+5:30). */
const STANDARD_MERIDIAN: Record<string, { lon: number; label: string }> = {
  "Asia/Kolkata": { lon: 82.5, label: "IST meridian (82.5°E)" },
  "America/New_York": { lon: -75, label: "Sample copy." },
  "America/Detroit": { lon: -75, label: "Sample copy." },
  "America/Toronto": { lon: -75, label: "Sample copy." },
  "America/Chicago": { lon: -90, label: "Sample copy." },
  "America/Winnipeg": { lon: -90, label: "Sample copy." },
  "America/Denver": { lon: -105, label: "Sample copy." },
  "America/Edmonton": { lon: -105, label: "Sample copy." },
  "America/Phoenix": { lon: -105, label: "Sample copy." },
  "America/Los_Angeles": { lon: -120, label: "Sample copy." },
  "America/Vancouver": { lon: -120, label: "Sample copy." },
  "Europe/London": { lon: 0, label: "Prime Meridian" },
  "Australia/Sydney": { lon: 150, label: "Sample copy." },
  "Australia/Melbourne": { lon: 150, label: "Sample copy." },
  "Australia/Brisbane": { lon: 150, label: "Sample copy." },
  "Australia/Adelaide": { lon: 142.5, label: "Sample copy." },
  "Australia/Perth": { lon: 120, label: "Sample copy." },
  "Asia/Dubai": { lon: 60, label: "Gulf meridian (60°E)" },
  "Asia/Muscat": { lon: 60, label: "Gulf meridian (60°E)" },
  "Asia/Qatar": { lon: 45, label: "Arabia meridian (45°E)" },
  "Asia/Kuwait": { lon: 45, label: "Arabia meridian (45°E)" },
  "Asia/Bahrain": { lon: 45, label: "Arabia meridian (45°E)" },
  "Asia/Riyadh": { lon: 45, label: "Arabia meridian (45°E)" },
  "Asia/Singapore": { lon: 120, label: "Singapore meridian (120°E)" },
  "Asia/Kuala_Lumpur": { lon: 120, label: "Singapore meridian (120°E)" },
  "Pacific/Auckland": { lon: 180, label: "Sample copy." },
};

const ZONE_FAMILY: Record<string, string> = {
  "Asia/Kolkata": "ist",
  "America/New_York": "et",
  "America/Detroit": "et",
  "America/Toronto": "et",
  "America/Chicago": "ct",
  "America/Winnipeg": "ct",
  "America/Denver": "mst",
  "America/Edmonton": "mst",
  "America/Phoenix": "mst",
  "America/Los_Angeles": "pt",
  "America/Vancouver": "pt",
  "Europe/London": "uk",
  "Australia/Sydney": "aet",
  "Australia/Melbourne": "aet",
  "Australia/Brisbane": "aet",
  "Australia/Adelaide": "acst",
  "Australia/Perth": "awst",
  "Asia/Dubai": "gst",
  "Asia/Muscat": "gst",
  "Asia/Qatar": "ast",
  "Asia/Kuwait": "ast",
  "Asia/Bahrain": "ast",
  "Asia/Riyadh": "ast",
  "Asia/Singapore": "sgt",
  "Asia/Kuala_Lumpur": "sgt",
  "Pacific/Auckland": "nzst",
};

const FAMILY_HUB: Record<string, string> = {
  ist: "kolkata",
  et: "new-york",
  ct: "chicago",
  mst: "edmonton",
  pt: "vancouver",
  aet: "sydney",
  uk: "london",
  gst: "dubai",
  ast: "riyadh",
  sgt: "singapore",
  nzst: "auckland",
};

const FAMILY_HUB_PEER: Record<string, string> = {
  ist: "mumbai",
  et: "toronto",
  ct: "houston",
  mst: "phoenix",
  pt: "los-angeles",
  aet: "melbourne",
  uk: "manchester",
  gst: "abu-dhabi",
  ast: "doha",
  sgt: "kuala-lumpur",
};

/** FNV-1a, stable across rebuilds. */
export function cityNameSeed(name: string): number {
  let hash = 2166136261;
  for (let i = 0; i < name.length; i += 1) {
    hash ^= name.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function blurbTemplateIndex(cityName: string): number {
  return cityNameSeed(cityName) % CITY_BLURB_TEMPLATES.length;
}

function formatCoords(city: AlmanacCity): string {
  const latHem = city.latitude >= 0 ? "N" : "S";
  const lonHem = city.longitude >= 0 ? "E" : "W";
  return `${Math.abs(city.latitude).toFixed(2)}°${latHem}, ${Math.abs(city.longitude).toFixed(2)}°${lonHem}`;
}

function instantOnCivilDate(isoDate: string): Date {
  return new Date(`${isoDate}T12:00:00.000Z`);
}

function zoneLabels(timeZone: string, isoDate: string): { longName: string; offset: string } {
  const when = instantOnCivilDate(isoDate);
  const longName =
    new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "long" })
      .formatToParts(when)
      .find((part) => part.type === "timeZoneName")?.value ?? timeZone;
  const offset =
    new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "shortOffset" })
      .formatToParts(when)
      .find((part) => part.type === "timeZoneName")?.value ?? "";
  return { longName, offset };
}

function solarMinutes(fromLon: number, toLon: number): number {
  return Math.round(Math.abs(fromLon - toLon) * 4);
}

function cityBySlug(slug: string): AlmanacCity | undefined {
  return ALMANAC_CITIES.find((city) => city.slug === slug);
}

function sameFamilyPeer(city: AlmanacCity): AlmanacCity | undefined {
  const family = ZONE_FAMILY[city.timezone];
  if (!family) return undefined;
  const hubSlug = FAMILY_HUB[family];
  if (hubSlug && city.slug === hubSlug) {
    const secondary = cityBySlug(FAMILY_HUB_PEER[family] ?? "");
    if (secondary && solarMinutes(city.longitude, secondary.longitude) >= 2) {
      return secondary;
    }
  }
  if (hubSlug && city.slug !== hubSlug) {
    const hub = cityBySlug(hubSlug);
    if (hub && solarMinutes(city.longitude, hub.longitude) >= 2) {
      return hub;
    }
  }
  const candidates = ALMANAC_CITIES.filter(
    (other) => other.slug !== city.slug && ZONE_FAMILY[other.timezone] === family,
  ).sort((left, right) => {
    const leftDelta = Math.abs(left.longitude - city.longitude);
    const rightDelta = Math.abs(right.longitude - city.longitude);
    if (leftDelta !== rightDelta) return leftDelta - rightDelta;
    return left.slug.localeCompare(right.slug);
  });
  for (const other of candidates) {
    if (solarMinutes(city.longitude, other.longitude) >= 2) {
      return other;
    }
  }
  return undefined;
}

function peerFact(city: AlmanacCity, peer: AlmanacCity, longName: string, offset: string): string {
  const minutes = solarMinutes(city.longitude, peer.longitude);
  const cityIsWest = city.longitude < peer.longitude;
  const clock = cityIsWest ? "later" : "earlier";
  const bearing = cityIsWest ? "west" : "east";
  const zone = offset ? `${longName} (${offset})` : longName;
  return `Sample copy ${city.name} ${minutes} ${minutes === 1 ? "" : "s"} ${bearing} ${peer.name} ${clock} ${zone}.`;
}

function meridianFact(
  city: AlmanacCity,
  longName: string,
  offset: string,
): { text: string; kind: CityFactKind } {
  const zone = offset ? `${longName} (${offset})` : longName;
  const meridian = STANDARD_MERIDIAN[city.timezone];
  if (!meridian) {
    return { text: `Sample copy ${zone}.`, kind: "zone-only" };
  }
  const minutes = solarMinutes(city.longitude, meridian.lon);
  if (minutes < 2) {
    return {
      text: `Sample copy ${zone} ${meridian.label}.`,
      kind: "meridian-on",
    };
  }
  const west = city.longitude < meridian.lon;
  const skew = west ? "behind" : "ahead of";
  return {
    text: `Sample copy ${zone} ${minutes} ${skew} ${meridian.label}.`,
    kind: "meridian-skew",
  };
}

export function citySpecificFact(city: AlmanacCity, isoDate: string): string {
  return cityFactParts(city, isoDate).text;
}

export function cityFactParts(
  city: AlmanacCity,
  isoDate: string,
): { text: string; kind: CityFactKind; peerSlug: string | null } {
  const { longName, offset } = zoneLabels(city.timezone, isoDate);
  const peer = sameFamilyPeer(city);
  if (peer) {
    return { text: peerFact(city, peer, longName, offset), kind: "peer", peerSlug: peer.slug };
  }
  const meridian = meridianFact(city, longName, offset);
  return { text: meridian.text, kind: meridian.kind, peerSlug: null };
}

export function cityCopyCombo(city: AlmanacCity, isoDate: string): {
  templateIndex: number;
  factKind: CityFactKind;
  peerSlug: string | null;
} {
  const fact = cityFactParts(city, isoDate);
  return {
    templateIndex: blurbTemplateIndex(city.name),
    factKind: fact.kind,
    peerSlug: fact.peerSlug,
  };
}

/** Replace this city's unique tokens so template structure can be compared. */
export function cityBlurbSkeleton(blurb: string, city: AlmanacCity): string {
  return blurb
    .replaceAll(city.name, "{name}")
    .replaceAll(city.country, "{country}")
    .replace(/\d+\.\d+°[NS], \d+\.\d+°[EW]/g, "{coords}");
}

export function cityPageCopy(tool: AlmanacTool, city: AlmanacCity, isoDate: string): CityPageCopy {
  const index = blurbTemplateIndex(city.name);
  const template = CITY_BLURB_TEMPLATES[index] ?? CITY_BLURB_TEMPLATES[0];
  return {
    blurb: template({
      tool,
      name: city.name,
      country: city.country,
      coords: formatCoords(city),
    }),
    fact: citySpecificFact(city, isoDate),
  };
}
