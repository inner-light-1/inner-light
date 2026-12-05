import fs from "node:fs";
import path from "node:path";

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

const DATA_PATH = path.join(process.cwd(), "data", "sky-events.json");

export const CALENDAR_2027_PATH = "/astrology/2027-calendar";
export const CALENDAR_2027_ICS_PATH = "/astrology/2027-calendar.ics";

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
      return CALENDAR_2027_PATH;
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

/** RFC 5545 content lines are capped at 75 octets; continuations start with a space. */
function icsFold(line: string): string {
  const parts: string[] = [];
  let current = "";
  let octets = 0;
  for (const char of line) {
    const size = Buffer.byteLength(char, "utf8");
    const limit = parts.length === 0 ? 75 : 74;
    if (octets + size > limit) {
      parts.push(current);
      current = "";
      octets = 0;
    }
    current += char;
    octets += size;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

/** Festival rows are civil dates stored as midnight UTC. */
const ALL_DAY_START = /T00:00:00(\.000)?Z$/;

/** ICS all-day DTEND is exclusive: the civil day after `iso`. */
function icsNextDate(iso: string): string {
  const next = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10).replace(/-/g, "");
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
    const allDay = event.kind === "festival" && ALL_DAY_START.test(event.startsAt);
    const dtStart = allDay ? `DTSTART;VALUE=DATE:${start.slice(0, 8)}` : `DTSTART:${start}`;
    const dtEnd = allDay
      ? `DTEND;VALUE=DATE:${icsNextDate(event.endsAt ?? event.startsAt)}`
      : `DTEND:${event.endsAt ? toIcsUtcStamp(event.endsAt) : start}`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${icsEscape(event.id)}@inner-light.live`,
      `DTSTAMP:${stamped}`,
      dtStart,
      dtEnd,
      `SUMMARY:${icsEscape(event.title)}`,
      `DESCRIPTION:${icsEscape(event.summary)}`,
      `URL:https://inner-light.live${skyEventHref(event)}`,
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return `${lines.map(icsFold).join("\r\n")}\r\n`;
}
