// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { findAlmanacCityByPlace } from "@/shared/config/cities";
import { site } from "@/shared/config/site";

import {
  festivalGuidesByDate,
  publicFestivalGuidesByDate,
  type FestivalGuide,
  type FestivalTimingFocus,
} from "@/features/guides/content/festivals2026";
import { parseCivilClock } from "@/features/panchang/lib/civilTime";
import { pageUrl } from "@/lib/seo/jsonld";

const FOCUS_ICON = {
  sunrise: "sunrise",
  sunset: "sunset",
  moonrise: "moon",
} as const;

export function timingFocusIcon(focus: FestivalTimingFocus) {
  return FOCUS_ICON[focus];
}

type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

function zonedParts(instant: Date, timeZone: string): ZonedParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? "0");
  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour: read("hour"),
    minute: read("minute"),
    second: read("second"),
  };
}

/** Convert a civil date + clock in a named zone to a real UTC instant. */
export function instantFromZonedCivil(
  isoDate: string,
  civilClock: string,
  timeZone: string,
): Date | null {
  const clock = parseCivilClock(civilClock);
  if (!clock) return null;
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return null;

  let utcMs = Date.UTC(year, month - 1, day, clock.hour24, clock.minute, clock.second);
  for (let i = 0; i < 4; i += 1) {
    const seen = zonedParts(new Date(utcMs), timeZone);
    const asUtc = Date.UTC(seen.year, seen.month - 1, seen.day, seen.hour, seen.minute, seen.second);
    const wanted = Date.UTC(year, month - 1, day, clock.hour24, clock.minute, clock.second);
    utcMs += wanted - asUtc;
  }
  return new Date(utcMs);
}

export function guideReferenceTimezone(guide: Pick<FestivalGuide, "city" | "country">): string {
  return findAlmanacCityByPlace(guide.city, guide.country)?.timezone ?? "Asia/Kolkata";
}

export function guideSoughtInstant(guide: FestivalGuide): Date | null {
  return instantFromZonedCivil(guide.date, guide[guide.timingFocus], guideReferenceTimezone(guide));
}

export function festivalCountdownLabel(guide: FestivalGuide, now: Date = new Date()): string {
  const target = guideSoughtInstant(guide);
  if (!target) return `Marked for ${guide.date}`;

  const ms = target.getTime() - now.getTime();
  const shortName = guide.title.replace(/\s+\d{4}$/, "");

  if (ms <= 0) {
    return `${shortName} was observed on this date`;
  }

  const dayMs = 24 * 60 * 60 * 1000;
  if (ms > dayMs) {
    const days = Math.ceil(ms / dayMs);
    return `${days} day${days === 1 ? "" : "s"} until ${shortName}`;
  }

  const hours = Math.floor(ms / (60 * 60 * 1000));
  const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
  if (hours >= 1) {
    return `${hours}h ${minutes}m until the sought ${guide.timingFocus}`;
  }
  const mins = Math.max(1, minutes);
  return `${mins} minute${mins === 1 ? "" : "s"} until the sought ${guide.timingFocus}`;
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function icsStamp(instant: Date): string {
  return instant.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function icsLocalStamp(isoDate: string, civilClock: string): string | null {
  const clock = parseCivilClock(civilClock);
  if (!clock) return null;
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return null;
  return `${y}${m}${d}T${pad2(clock.hour24)}${pad2(clock.minute)}${pad2(clock.second)}`;
}

export type FestivalCalendarPayload = {
  ics: string;
  filename: string;
  googleUrl: string;
};

export function buildFestivalCalendar(guide: FestivalGuide): FestivalCalendarPayload | null {
  const timeZone = guideReferenceTimezone(guide);
  const startLocal = icsLocalStamp(guide.date, guide[guide.timingFocus]);
  if (!startLocal) return null;

  const start = guideSoughtInstant(guide);
  if (!start) return null;
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const endParts = zonedParts(end, timeZone);
  const endDate = `${endParts.year}-${pad2(endParts.month)}-${pad2(endParts.day)}`;
  const endClock = `${pad2(endParts.hour)}:${pad2(endParts.minute)}:${pad2(endParts.second)}`;
  const endLocal = icsLocalStamp(endDate, endClock);
  if (!endLocal) return null;

  const url = pageUrl(`/guides/${guide.slug}`);
  const summary = `${guide.title} — ${guide.muhuratHeading}`;
  const description = `${guide.soughtWindow}\\n\\n${url}`;
  const uid = `${guide.slug}@${site.url.replace(/^https?:\/\//, "")}`;

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Inner Light//Festival Guide//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${icsStamp(new Date())}`,
    `DTSTART;TZID=${timeZone}:${startLocal}`,
    `DTEND;TZID=${timeZone}:${endLocal}`,
    `SUMMARY:${escapeIcs(summary)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    `LOCATION:${escapeIcs(`${guide.city}, ${guide.country}`)}`,
    `URL:${url}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");

  const googleUrl =
    `https://calendar.google.com/calendar/render?action=TEMPLATE` +
    `&text=${encodeURIComponent(summary)}` +
    `&dates=${startLocal}/${endLocal}` +
    `&ctz=${encodeURIComponent(timeZone)}` +
    `&details=${encodeURIComponent(`${guide.soughtWindow}\n\n${url}`)}` +
    `&location=${encodeURIComponent(`${guide.city}, ${guide.country}`)}`;

  return {
    ics,
    filename: `${guide.slug}.ics`,
    googleUrl,
  };
}

function escapeIcs(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

export function neighboringFestivalGuides(slug: string): {
  previous: FestivalGuide | null;
  next: FestivalGuide | null;
} {
  const ordered = publicFestivalGuidesByDate();
  const index = ordered.findIndex((guide) => guide.slug === slug);
  if (index < 0) return { previous: null, next: null };
  return {
    previous: index > 0 ? ordered[index - 1] : null,
    next: index < ordered.length - 1 ? ordered[index + 1] : null,
  };
}

/** Other catalog festivals on the same civil YYYY-MM as this guide (excludes self). */
export function festivalGuidesInSameMonth(slug: string): FestivalGuide[] {
  const ordered = publicFestivalGuidesByDate();
  const current =
    ordered.find((guide) => guide.slug === slug) ??
    festivalGuidesByDate().find((guide) => guide.slug === slug);
  if (!current) return [];
  const monthPrefix = current.date.slice(0, 7);
  return ordered.filter(
    (guide) => guide.slug !== slug && guide.date.startsWith(monthPrefix),
  );
}
