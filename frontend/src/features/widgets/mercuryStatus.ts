/**
 * Pure Mercury retrograde / direct status for the sky-status widget.
 * No fs or server imports so it can be unit-tested; the loader feeds it rows
 * from data/sky/sky-events-2026-2028.json (primary) or data/sky-events.json
 * (fallback).
 */

export type MercuryStationRow = {
  planet: string;
  event: string;
  utc: string;
  sign: string;
  degree: number;
  minute: number;
};

export type MercuryNextStation = {
  /** What Mercury does at the station. */
  turn: "retrograde" | "direct";
  /** ISO UTC timestamp of the station. */
  utc: string;
  /** Civil UTC date (YYYY-MM-DD). */
  date: string;
  /** HH:MM in UTC. */
  time: string;
  sign: string | null;
  degree: number | null;
  minute: number | null;
};

export type MercuryStatus = {
  retrograde: boolean;
  next: MercuryNextStation | null;
};

function parseMs(utc: string): number {
  return Date.parse(utc);
}

function toNext(row: MercuryStationRow, turn: "retrograde" | "direct"): MercuryNextStation {
  const ms = parseMs(row.utc);
  const iso = new Date(ms).toISOString();
  return {
    turn,
    utc: iso,
    date: iso.slice(0, 10),
    time: iso.slice(11, 16),
    sign: row.sign || null,
    degree: Number.isFinite(row.degree) ? row.degree : null,
    minute: Number.isFinite(row.minute) ? row.minute : null,
  };
}

/**
 * Status at `atMs`: after the latest Mercury station at or before `atMs`,
 * "stations retrograde" means retrograde and "stations direct" means direct —
 * the same rule as isPlanetRetrogradeAt in skyStationsCatalog.
 */
export function mercuryStatusFromStations(
  rows: MercuryStationRow[],
  atMs: number,
): MercuryStatus | null {
  const stations = rows
    .filter(
      (row) =>
        row.planet.trim().toLowerCase() === "mercury" &&
        (row.event === "stations retrograde" || row.event === "stations direct") &&
        Number.isFinite(parseMs(row.utc)),
    )
    .sort((a, b) => parseMs(a.utc) - parseMs(b.utc));
  if (!stations.length || !Number.isFinite(atMs)) return null;

  let retrograde = false;
  let seenPast = false;
  for (const row of stations) {
    if (parseMs(row.utc) > atMs) break;
    seenPast = true;
    retrograde = row.event === "stations retrograde";
  }
  const upcoming = stations.find((row) => parseMs(row.utc) > atMs);
  // Without a station on either side we cannot say anything honest.
  if (!seenPast && !upcoming) return null;
  if (!seenPast && upcoming) {
    // Before the first catalog row the status is the opposite of the first turn.
    retrograde = upcoming.event === "stations direct";
  }
  return {
    retrograde,
    next: upcoming
      ? toNext(upcoming, upcoming.event === "stations retrograde" ? "retrograde" : "direct")
      : null,
  };
}

export type MercurySkyEventRow = {
  id: string;
  kind: string;
  title: string;
  summary?: string;
  startsAt: string;
  endsAt?: string;
};

/**
 * Fallback: turn data/sky-events.json Mercury retrograde windows
 * (id `mercury-rx-*`, excluding shadow rows) into station rows. Only complete
 * windows (with `endsAt`) are used so a missing direct date never leaves
 * Mercury "retrograde" forever.
 */
export function mercuryStationsFromSkyEvents(events: MercurySkyEventRow[]): MercuryStationRow[] {
  const rows: MercuryStationRow[] = [];
  for (const event of events) {
    if (event.kind !== "retrograde" || !event.endsAt) continue;
    if (!/^mercury-rx-/.test(event.id) || /shadow/i.test(event.id) || /shadow/i.test(event.title)) {
      continue;
    }
    const blank = { planet: "mercury", sign: "", degree: Number.NaN, minute: Number.NaN };
    rows.push({ ...blank, event: "stations retrograde", utc: event.startsAt });
    rows.push({ ...blank, event: "stations direct", utc: event.endsAt });
  }
  return rows;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "13 Nov 2026" from a YYYY-MM-DD civil date. */
export function formatStationDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day) return date;
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

/** "Stations direct 13 Nov 2026, 15:53 UTC" — null when no station is known. */
export function describeNextStation(next: MercuryNextStation | null): string | null {
  if (!next) return null;
  const verb = next.turn === "direct" ? "Stations direct" : "Stations retrograde";
  return `${verb} ${formatStationDate(next.date)}, ${next.time} UTC`;
}

/** "Pisces 8°29′" or null when the sign is unknown (fallback data). */
export function describeStationPlace(next: MercuryNextStation | null): string | null {
  if (!next?.sign) return null;
  if (next.degree === null || next.minute === null) return next.sign;
  return `${next.sign} ${next.degree}\u00B0${String(next.minute).padStart(2, "0")}\u2032`;
}
