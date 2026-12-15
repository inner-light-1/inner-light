// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { AlmanacCity } from "@/shared/config/cities";

/** Zones that observe DST for cities in the restored SEO set. */
const DST_ZONE_PREFIXES = [
  "America/",
  "US/",
  "Canada/",
  "Europe/London",
  "Europe/Belfast",
  "Australia/",
  "Pacific/Auckland",
] as const;

/** Fixed-offset zones (no DST), including AU states that stay on standard time. */
const NO_DST_ZONES = new Set([
  "Asia/Dubai",
  "Asia/Muscat",
  "Asia/Kolkata",
  "Asia/Calcutta",
  "Asia/Karachi",
  "Asia/Kathmandu",
  "Asia/Dhaka",
  "Asia/Colombo",
  // Queensland / Gold Coast — Australia/ prefix alone would mis-label these.
  "Australia/Brisbane",
  "Australia/Lindeman",
  "Australia/Perth",
  "Australia/Eucla",
  "Australia/Darwin",
]);

const NO_DST_ZONE_PREFIXES = ["Indian/"] as const;

export function cityObservesDst(timezone: string): boolean {
  if (NO_DST_ZONES.has(timezone)) return false;
  if (NO_DST_ZONE_PREFIXES.some((p) => timezone === p || timezone.startsWith(p))) {
    return false;
  }
  return DST_ZONE_PREFIXES.some((p) => timezone === p || timezone.startsWith(p));
}

function coords(city: AlmanacCity): string {
  const latHem = city.latitude >= 0 ? "N" : "S";
  const lonHem = city.longitude >= 0 ? "E" : "W";
  return `${Math.abs(city.latitude).toFixed(4)}°${latHem} ${Math.abs(city.longitude).toFixed(4)}°${lonHem}`;
}

/**
 * Next DST transition note for restored city pages. Every sentence carries the
 * city name and coordinates so uniqueness checks are not dominated by shared
 * DST boilerplate.
 */
export function cityDstNote(city: AlmanacCity, aroundIsoDate: string): string {
  const tz = city.timezone;
  const where = `${city.name} at ${coords(city)} (${tz})`;

  if (!cityObservesDst(tz)) {
    return (
      `${where} keeps a fixed civil offset from UTC with no daylight saving change. ` +
      `For ${city.name}, Choghadiya watches on ${aroundIsoDate} move only when sunrise and sunset ` +
      `at ${coords(city)} change length — not when a DST law flips the clock.`
    );
  }

  const probe = findNextTransition(tz, aroundIsoDate);
  if (probe) {
    const shift =
      probe.deltaMinutes > 0
        ? `spring forward by ${probe.deltaMinutes} minutes`
        : `fall back by ${Math.abs(probe.deltaMinutes)} minutes`;
    return (
      `${where} observes daylight saving. The next change after ${aroundIsoDate} is around ` +
      `${probe.isoDate}, when ${city.name} clocks ${shift}. ` +
      `Amrit, Rahu Kaal, Yamaganda, Gulika and Abhijit labels for ${city.name} on ${aroundIsoDate} ` +
      `shift by that civil step while slot lengths still follow sunrise and sunset at ${coords(city)}.`
    );
  }

  return (
    `${where} observes daylight saving. When ${city.name} clocks jump, muhurta labels move with ` +
    `the civil clock; slot minutes for ${aroundIsoDate} still come from sunrise and sunset at ${coords(city)}.`
  );
}

/** First offset change strictly after `afterIso` (scans ~18 months ahead). */
function findNextTransition(
  timeZone: string,
  afterIso: string,
): { isoDate: string; deltaMinutes: number } | null {
  const start = new Date(`${afterIso}T12:00:00Z`);
  let prevOffset = offsetMinutesAt(timeZone, afterIso);
  for (let i = 1; i <= 560; i += 1) {
    const d = new Date(start.getTime());
    d.setUTCDate(d.getUTCDate() + i);
    const iso = d.toISOString().slice(0, 10);
    const offset = offsetMinutesAt(timeZone, iso);
    if (offset !== prevOffset) {
      return { isoDate: iso, deltaMinutes: offset - prevOffset };
    }
    prevOffset = offset;
  }
  return null;
}

function offsetMinutesAt(timeZone: string, isoDate: string): number {
  const utc = new Date(`${isoDate}T12:00:00Z`);
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "shortOffset",
    hour: "2-digit",
    hour12: false,
  });
  const parts = fmt.formatToParts(utc);
  const name = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT";
  const m = name.match(/GMT([+-])(\d{1,2})(?::?(\d{2}))?/i);
  if (!m) return 0;
  const sign = m[1] === "-" ? -1 : 1;
  const hours = Number(m[2]);
  const mins = Number(m[3] ?? "0");
  return sign * (hours * 60 + mins);
}
