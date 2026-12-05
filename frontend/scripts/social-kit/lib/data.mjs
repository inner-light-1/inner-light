// Loads Inner Light engine data and exposes strict lookups.
// Every lookup THROWS if the fact is not present in the data files, so no caption can cite a sky event
// that the site does not actually publish.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, "..", "..", "..");

const readJson = (rel) => JSON.parse(readFileSync(path.join(ROOT, rel), "utf8"));

export const calendar = readJson("data/sky-events.json");
export const sky = readJson("data/sky/sky-events-2026-2028.json");

export const SITE = "https://inner-light.live";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Parse "2026-12-09T00:52Z" or full ISO into a Date (UTC). */
export function toDate(utc) {
  const s = utc.length === 16 ? `${utc.slice(0, 16)}:00Z` : utc;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) throw new Error(`Bad date: ${utc}`);
  return d;
}

function zoneParts(d, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  }).formatToParts(d);
  const get = (t) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    month: get("month"),
    day: get("day"),
    time: `${get("hour")}:${get("minute")} ${get("dayPeriod")}`,
    tz: get("timeZoneName"),
  };
}

/** US-English time strings for one instant. */
export function times(utc) {
  const d = toDate(utc);
  const et = zoneParts(d, "America/New_York");
  const pt = zoneParts(d, "America/Los_Angeles");
  const utcStr = `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")} UTC`;
  const utcDate = `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
  return {
    iso: d.toISOString(),
    et: `${et.month} ${et.day}, ${et.time} ${et.tz}`,
    pt: `${pt.month} ${pt.day}, ${pt.time} ${pt.tz}`,
    etShort: `${et.time} ${et.tz}`,
    ptShort: `${pt.time} ${pt.tz}`,
    etDate: `${et.month} ${et.day}`,
    utc: `${utcDate}, ${utcStr}`,
    utcShort: utcStr,
    utcDate,
    both: `${et.time} ${et.tz} / ${pt.time} ${pt.tz}`,
  };
}

export function dayDiff(fromISODate, toUtc) {
  const a = Date.parse(`${fromISODate}T00:00:00Z`);
  const b = Date.parse(toDate(toUtc).toISOString().slice(0, 10) + "T00:00:00Z");
  return Math.round((b - a) / 86400000);
}

export function longDate(isoDate) {
  const d = new Date(`${isoDate}T12:00:00Z`);
  return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(d);
}

export function shortDate(isoDate) {
  const d = new Date(`${isoDate}T12:00:00Z`);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Station from sky-events-2026-2028.json, matched by planet, event and UTC date (YYYY-MM-DD). */
export function station(planet, event, utcDay) {
  const s = sky.stations.find((x) => x.planet === planet && x.event === event && x.utc.startsWith(utcDay));
  if (!s) throw new Error(`Station not in data: ${planet} ${event} ${utcDay}`);
  const t = times(s.utc);
  return {
    ...s,
    planet: cap(s.planet),
    pos: `${s.degree}\u00b0${String(s.minute).padStart(2, "0")}\u2032 ${s.sign}`,
    t,
  };
}

/** Moon phase from sky-events-2026-2028.json. */
export function moon(phase, utcDay) {
  const m = sky.moon_phases.find((x) => x.phase === phase && x.utc.startsWith(utcDay));
  if (!m) throw new Error(`Moon phase not in data: ${phase} ${utcDay}`);
  return { ...m, t: times(m.utc) };
}

/** Event from data/sky-events.json by id. */
export function event(id) {
  const e = calendar.events.find((x) => x.id === id);
  if (!e) throw new Error(`Event not in data: ${id}`);
  return { ...e, t: times(e.startsAt) };
}

export function eventsInYear(year, kind) {
  return calendar.events.filter((e) => e.startsAt.startsWith(String(year)) && (!kind || e.kind === kind));
}

export function stationsBetween(planet, fromDay, toDay) {
  return sky.stations.filter((s) => s.planet === planet && s.utc.slice(0, 10) >= fromDay && s.utc.slice(0, 10) <= toDay);
}

export function link(pathname, day, medium) {
  const url = new URL(pathname, SITE);
  url.searchParams.set("utm_source", medium);
  url.searchParams.set("utm_medium", "social");
  url.searchParams.set("utm_campaign", "social-kit-30d");
  url.searchParams.set("utm_content", `day-${String(day).padStart(2, "0")}`);
  return url.toString();
}
