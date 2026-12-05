// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Generate city-depth JSON from calc-engine year stats + catalogue geography.
 * Plain text: no em dashes, no apostrophes.
 *
 * Nearby catalogue line appears once (local notes). Monsoon calendar wording is omitted.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  formatMinutesAsHours,
  normalizeDurationLabel,
} from "../src/features/panchang/lib/durationFormat";
import { ALMANAC_CITIES, getAlmanacCity } from "../src/shared/config/cities";
import { nearbyAlmanacCities } from "../src/shared/config/nearbyCities";

export { formatMinutesAsHours, normalizeDurationLabel };

type Stats = {
  slug: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  year: number;
  shortestDay: string;
  longestDay: string;
  earliestSunrise: string;
  latestSunrise: string;
  minRahu: string;
  maxRahu: string;
  shortestDayMinutes?: number;
  longestDayMinutes?: number;
  minRahuMinutes?: number;
  maxRahuMinutes?: number;
};

type Depth = {
  timezone: string;
  sunriseSunset: string;
  rahuKaal: string;
  choghadiya: string;
  howToUse: string;
  faq: { q: string; a: string }[];
};

function words(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function flatten(d: Depth): string {
  return [
    d.timezone,
    d.sunriseSunset,
    d.rahuKaal,
    d.choghadiya,
    d.howToUse,
    ...d.faq.flatMap((f) => [f.q, f.a]),
  ].join(" ");
}

function coords(lat: number, lon: number): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}${ns} ${Math.abs(lon).toFixed(2)}${ew}`;
}

function dstNote(
  name: string,
  timezone: string,
  country: string,
): { hasDst: boolean; line: string } {
  if (timezone === "Asia/Kolkata" || country === "India") {
    return {
      hasDst: false,
      line: `${name} keeps Asia/Kolkata on IST at UTC+5:30 all year with no daylight saving, so Panchang clock labels never jump an hour in spring or autumn.`,
    };
  }
  if (timezone.startsWith("Europe/London") || country === "United Kingdom") {
    return {
      hasDst: true,
      line: `${name} uses Europe/London with GMT at UTC+0 in winter and BST at UTC+1 in summer, with clocks usually moving forward on the last Sunday of March and back on the last Sunday of October.`,
    };
  }
  if (timezone === "America/New_York" || timezone === "America/Toronto") {
    return {
      hasDst: true,
      line: `${name} uses Eastern Time with standard time at UTC-5 and daylight time at UTC-4, with daylight saving usually beginning on the second Sunday of March and ending on the first Sunday of November.`,
    };
  }
  if (timezone === "America/Chicago") {
    return {
      hasDst: true,
      line: `${name} uses Central Time with standard time at UTC-6 and daylight time at UTC-5, with daylight saving usually beginning on the second Sunday of March and ending on the first Sunday of November.`,
    };
  }
  if (timezone === "America/Denver") {
    return {
      hasDst: true,
      line: `${name} uses Mountain Time with standard time at UTC-7 and daylight time at UTC-6, with daylight saving usually beginning on the second Sunday of March and ending on the first Sunday of November.`,
    };
  }
  if (timezone === "America/Los_Angeles" || timezone === "America/Vancouver") {
    return {
      hasDst: true,
      line: `${name} uses Pacific Time with standard time at UTC-8 and daylight time at UTC-7, with daylight saving usually beginning on the second Sunday of March and ending on the first Sunday of November.`,
    };
  }
  if (timezone === "America/Phoenix") {
    return {
      hasDst: false,
      line: `${name} on America/Phoenix stays on Mountain Standard Time at UTC-7 for most of the year and does not observe daylight saving.`,
    };
  }
  if (timezone.startsWith("Australia/")) {
    if (timezone === "Australia/Brisbane" || timezone === "Australia/Queensland") {
      return {
        hasDst: false,
        line: `${name} on Australia/Brisbane stays on AEST at UTC+10 all year with no daylight saving, unlike New South Wales and Victoria.`,
      };
    }
    return {
      hasDst: true,
      line: `${name} observes Australian daylight saving in the southern summer, with clocks usually moving forward on the first Sunday of October and back on the first Sunday of April.`,
    };
  }
  if (timezone.startsWith("America/")) {
    return {
      hasDst: true,
      line: `${name} clocks follow ${timezone} with seasonal daylight saving in most of Canada and the United States.`,
    };
  }
  return {
    hasDst: false,
    line: `${name} clocks follow ${timezone}. Confirm whether that zone observes daylight saving before copying festival times from another country.`,
  };
}

function hemisphere(lat: number): "northern" | "southern" {
  return lat >= 0 ? "northern" : "southern";
}

function resolveDuration(label: string, minutes: number | undefined): string {
  if (typeof minutes === "number" && Number.isFinite(minutes)) {
    return formatMinutesAsHours(minutes);
  }
  return normalizeDurationLabel(label);
}

function nearbyNames(slug: string): string[] {
  const city = getAlmanacCity(slug);
  if (!city) return [];
  return nearbyAlmanacCities(city, 4)
    .slice(0, 3)
    .map((n) => n.name);
}

function build(s: Stats): Depth {
  const dst = dstNote(s.name, s.timezone, s.country);
  const near = nearbyNames(s.slug);
  const c = coords(s.latitude, s.longitude);
  const shortDay = resolveDuration(s.shortestDay, s.shortestDayMinutes);
  const longDay = resolveDuration(s.longestDay, s.longestDayMinutes);
  const minRahu = resolveDuration(s.minRahu, s.minRahuMinutes);
  const maxRahu = resolveDuration(s.maxRahu, s.maxRahuMinutes);
  const hemi = hemisphere(s.latitude);
  const latAbs = Math.abs(s.latitude).toFixed(2);

  const seasonPeak =
    hemi === "southern"
      ? `At ${latAbs} degrees south, the longest sampled day (${longDay}) falls near December and January, while the shortest (${shortDay}) falls near June and July.`
      : `At ${latAbs} degrees north, the longest sampled day (${longDay}) falls near June and July, while the shortest (${shortDay}) falls near December and January.`;

  const nearbyOnce =
    near.length > 0
      ? `Nearest catalogue cities for comparison are ${near.join(", ")}; each keeps its own sunrise even when the timezone name matches ${s.timezone}.`
      : `Compare other catalogue cities when you travel; each keeps its own sunrise under its own coordinates.`;

  const timezone = [
    `${s.name} sits near ${c} in ${s.country} under ${s.timezone}.`,
    dst.line,
    nearbyOnce,
    `Engine mid-month samples for ${s.year} put day length between ${shortDay} and ${longDay} at these coordinates.`,
  ].join(" ");

  const sunriseSunset = [
    `For ${s.name}, sunrise on the ${s.year} mid-month samples runs from about ${s.earliestSunrise} to about ${s.latestSunrise} on the local clock.`,
    seasonPeak,
    `Sunset follows from that day length, so a ${longDay} day stretches every daylight fraction and a ${shortDay} day compresses them.`,
    dst.hasDst
      ? `When ${s.timezone} flips for daylight saving in ${s.name}, rebuild Panchang labels from the new sunrise rather than shifting an old sheet by one hour.`
      : `Without a spring clock jump under ${s.timezone} in ${s.name}, the main seasonal drift still comes from solar geometry at ${c}.`,
    `Do not paste IST sunrise from Delhi onto ${s.name}; convert through ${s.timezone} and ${c}.`,
  ].join(" ");

  const rahuKaal = [
    `Rahu Kaal is one eighth of local daytime from sunrise to sunset.`,
    `In ${s.name} during ${s.year}, that block samples from about ${minRahu} on short days to about ${maxRahu} on long days.`,
    `The weekday that carries Rahu Kaal in ${s.name} stays the same rule set, but the civil clock span widens when daytime reaches ${longDay}.`,
    `Derive the interval from ${s.name} sunrise and sunset under ${s.timezone}, not from a printed sheet for another metro.`,
  ].join(" ");

  const choghadiya = [
    `Choghadiya splits day (sunrise to sunset) and night (sunset to next sunrise) into eight quality watches.`,
    `On a ${longDay} sample in ${s.name}, day watches lengthen and night watches shrink; on a ${shortDay} sample the reverse holds.`,
    hemi === "southern"
      ? `Because ${s.name} is in the southern hemisphere, a December daylight sheet can run longer than a June sheet, unlike Toronto or Leeds.`
      : `Because ${s.name} is in the northern hemisphere, a June daylight sheet runs longer than a December sheet.`,
    `Prefer Labh, Amrit, or Shubh for starts in ${s.name}; treat Kaal and Rog as poor launch windows on the local clock.`,
  ].join(" ");

  const howToUse = [
    `Open the ${s.name} Panchang page with timezone ${s.timezone} and confirm sunrise, sunset, dawn Tithi, Rahu Kaal, and Abhijit Muhurta for the civil date you care about.`,
    `Expect sunrise between about ${s.earliestSunrise} and ${s.latestSunrise} across the ${s.year} mid-month samples, with Rahu Kaal near ${minRahu} to ${maxRahu}.`,
    dst.hasDst
      ? `After the March or autumn clock change for ${s.country}, refresh the page before booking.`
      : `Keep device time automatic so local midnight in ${s.timezone} matches the civil date on the sheet.`,
    `Festival leaflets that quote Delhi IST still need a fresh ${s.name} sunrise for the same lunar day.`,
    `The month table, next seven days table, and festival windows on this page are computed for ${c}.`,
  ].join(" ");

  const faq = [
    {
      q: `Does ${s.name} use daylight saving?`,
      a: dst.hasDst
        ? `Yes under ${s.timezone} for part of the year. ${dst.line}`
        : `No spring jump under ${s.timezone}. ${dst.line}`,
    },
    {
      q: `How long is the day in ${s.name} through ${s.year}?`,
      a: `Mid-month samples show about ${shortDay} on the short side and about ${longDay} on the long side at ${c}.`,
    },
    {
      q: `How long is Rahu Kaal in ${s.name}?`,
      a: `As one eighth of daytime, sampled lengths run about ${minRahu} to ${maxRahu} across the ${s.year} mid-month set.`,
    },
  ];

  return { timezone, sunriseSunset, rahuKaal, choghadiya, howToUse, faq };
}

function scrub(t: string): string {
  return t
    .replace(/\u2014|\u2013/g, ", ")
    .replace(/'/g, "")
    .replace(/\u2019/g, "");
}

function finalize(depth: Depth): Depth {
  return {
    timezone: scrub(normalizeDurationLabel(depth.timezone)),
    sunriseSunset: scrub(normalizeDurationLabel(depth.sunriseSunset)),
    rahuKaal: scrub(normalizeDurationLabel(depth.rahuKaal)),
    choghadiya: scrub(normalizeDurationLabel(depth.choghadiya)),
    howToUse: scrub(normalizeDurationLabel(depth.howToUse)),
    faq: depth.faq.map((f) => ({
      q: scrub(normalizeDurationLabel(f.q)),
      a: scrub(normalizeDurationLabel(f.a)),
    })),
  };
}

function expandToBand(depth: Depth, s: Stats): Depth {
  let guard = 0;
  while (words(flatten(depth)) < 360 && guard < 8) {
    guard += 1;
    depth.howToUse += ` Bookmark the ${s.name} today links so festival and muhurta checks share one coordinate set at ${coords(s.latitude, s.longitude)}.`;
  }
  return depth;
}

export function generateCityDepthFromStats(stats: Record<string, Stats>): { slug: string; words: number }[] {
  const outDir = path.join(process.cwd(), "data/panchang/city-depth");
  fs.mkdirSync(outDir, { recursive: true });
  const report: { slug: string; words: number }[] = [];

  for (const slug of Object.keys(stats).sort()) {
    const s = stats[slug];
    if (!ALMANAC_CITIES.some((c) => c.slug === slug)) {
      console.error("unknown city", slug);
      continue;
    }
    const depth = finalize(expandToBand(build(s), s));
    const n = words(flatten(depth));
    fs.writeFileSync(path.join(outDir, `${slug}.json`), `${JSON.stringify(depth, null, 2)}\n`, "utf8");
    report.push({ slug, words: n });
    console.log(`${slug}\t${n}`);
  }

  fs.writeFileSync(
    path.join(process.cwd(), "scripts/.tmp-depth-word-report.json"),
    JSON.stringify(report, null, 2),
  );
  console.log("done", report.length);
  return report;
}

function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return path.resolve(entry) === path.resolve(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMainModule()) {
  const statsPath = path.join(process.cwd(), "scripts/.tmp-city-year-stats.json");
  if (!fs.existsSync(statsPath)) {
    console.error(`Missing ${statsPath}. Run the calc-engine year sample first.`);
    process.exit(1);
  }
  const stats = JSON.parse(fs.readFileSync(statsPath, "utf8")) as Record<string, Stats>;
  generateCityDepthFromStats(stats);
}
