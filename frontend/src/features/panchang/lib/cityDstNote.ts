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

const NO_DST_ZONE_PREFIXES = [
  "Asia/Dubai",
  "Asia/Muscat",
  "Asia/Kolkata",
  "Asia/Calcutta",
  "Asia/Karachi",
  "Asia/Kathmandu",
  "Asia/Dhaka",
  "Asia/Colombo",
  "Indian/",
] as const;

export function cityObservesDst(timezone: string): boolean {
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

  const year = Number(aroundIsoDate.slice(0, 4));
  const probe = findApproxTransition(tz, year);
  if (probe) {
    const shift =
      probe.deltaMinutes > 0
        ? `spring forward by ${probe.deltaMinutes} minutes`
        : `fall back by ${Math.abs(probe.deltaMinutes)} minutes`;
    return (
      `${where} observes daylight saving. Around ${probe.isoDate}, ${city.name} clocks ${shift}. ` +
      `Amrit, Rahu Kaal, Yamaganda, Gulika and Abhijit labels for ${city.name} on ${aroundIsoDate} ` +
      `shift by that civil step while slot lengths still follow sunrise and sunset at ${coords(city)}.`
    );
  }

  return (
    `${where} observes daylight saving. When ${city.name} clocks jump, muhurta labels move with ` +
    `the civil clock; slot minutes for ${aroundIsoDate} still come from sunrise and sunset at ${coords(city)}.`
  );
}

function findApproxTransition(
  timeZone: string,
  year: number,
): { isoDate: string; deltaMinutes: number } | null {
  let prevOffset: number | null = null;
  for (let month = 1; month <= 12; month += 1) {
    for (let day = 1; day <= 28; day += 1) {
      const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const offset = offsetMinutesAt(timeZone, iso);
      if (prevOffset != null && offset !== prevOffset) {
        return { isoDate: iso, deltaMinutes: offset - prevOffset };
      }
      prevOffset = offset;
    }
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
