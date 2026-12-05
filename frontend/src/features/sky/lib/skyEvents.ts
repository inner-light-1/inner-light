// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import fs from "node:fs";
import path from "node:path";
import { getContentRoot } from "@/shared/lib/contentRoot";

export type SkyEventKind = "retrograde" | "moon" | "festival" | "eclipse" | "other";

export type SkyEventZones = {
  usEastern?: string;
  usPacific?: string;
  uk?: string;
  australiaEastern?: string;
};

export type SkyEvent = {
  id: string;
  kind: SkyEventKind;
  title: string;
  summary: string;
  /** ISO date or datetime (UTC or offset). */
  startsAt: string;
  endsAt?: string;
  href?: string;
  /** Optional civil/local display strings for the 2027 calendar table. */
  zones?: SkyEventZones;
  /** Tropical sign slug for the featured body at startsAt (moon/sun events). */
  bodySign?: string;
};

export type SkyEventsFile = {
  updated?: string;
  year?: number;
  events: SkyEvent[];
};

const DATA_PATH = path.join(getContentRoot(), "data", "sky-events.json");

/**
 * Load data/sky-events.json. Missing or invalid file → empty list (home/calendar
 * degrade gracefully until the file is added).
 */
export function loadSkyEvents(): SkyEventsFile {
  try {
    if (!fs.existsSync(DATA_PATH)) {
      return { events: [] };
    }
    const raw = JSON.parse(fs.readFileSync(DATA_PATH, "utf8")) as SkyEventsFile;
    if (!raw || !Array.isArray(raw.events)) return { events: [] };
    return {
      updated: typeof raw.updated === "string" ? raw.updated : undefined,
      year: typeof raw.year === "number" ? raw.year : undefined,
      events: raw.events.filter(
        (event) =>
          event &&
          typeof event.id === "string" &&
          typeof event.title === "string" &&
          typeof event.startsAt === "string",
      ),
    };
  } catch {
    return { events: [] };
  }
}

export function skyEventsFileExists(): boolean {
  return fs.existsSync(DATA_PATH);
}

/** Kind fallback when an event row has no `href` of its own. */
export function skyEventHref(event: SkyEvent): string {
  if (event.href?.trim()) return event.href.trim();
  switch (event.kind) {
    case "moon":
      return "/astrology/moon-phase";
    case "retrograde":
      return "/astrology/retrogrades-today";
    case "festival":
      return "/festivals";
    case "eclipse":
    case "other":
    default:
      return "/astrology/calendar-2027";
  }
}

/** Next upcoming events for the home “Coming up” cards. */
export function nextSkyEventCards(limit = 3): SkyEvent[] {
  const now = Date.now();
  return loadSkyEvents()
    .events.filter((event) => {
      const t = Date.parse(event.startsAt);
      return Number.isFinite(t) && t >= now - 24 * 60 * 60 * 1000;
    })
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
    .slice(0, limit);
}

/** Events for a calendar year page (defaults to 2027). */
export function skyEventsForYear(year = 2027): SkyEvent[] {
  return loadSkyEvents()
    .events.filter((event) => event.startsAt.startsWith(String(year)))
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}

function icsEscape(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

function toIcsUtcStamp(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "";
  return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

/** Build a multi-event ICS calendar from sky-events rows. */
export function buildSkyEventsIcs(events: SkyEvent[], calendarName = "Inner Light Sky 2027"): string {
  const stamped = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Inner Light//Sky Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${icsEscape(calendarName)}`,
  ];

  for (const event of events) {
    const start = toIcsUtcStamp(event.startsAt);
    if (!start) continue;
    const end = event.endsAt ? toIcsUtcStamp(event.endsAt) : start;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${icsEscape(event.id)}@inner-light.live`,
      `DTSTAMP:${stamped}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${icsEscape(event.title)}`,
      `DESCRIPTION:${icsEscape(event.summary)}`,
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}
