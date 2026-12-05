import "server-only";

import { loadSkyEvents } from "@/features/sky/lib/skyEvents";
import { loadSkyStationsCatalog } from "@/features/sky/lib/skyStationsCatalog";
import { todayUtcDate } from "@/features/sky/lib/today";
import {
  loadMoonPhaseWidgetData,
  type MoonPhaseWidgetData,
} from "@/features/widgets/loadMoonPhaseWidget";
import {
  mercuryStationsFromSkyEvents,
  mercuryStatusFromStations,
  type MercuryStatus,
} from "@/features/widgets/mercuryStatus";

export type SkyStatusWidgetData = {
  /** UTC civil date for the snapshot (noon UTC, same as the other widgets). */
  date: string;
  moon: MoonPhaseWidgetData;
  /** null when neither sky-events file can answer. */
  mercury: MercuryStatus | null;
};

/** Primary: data/sky/sky-events-2026-2028.json. Fallback: data/sky-events.json. */
function loadMercuryStatus(date: string): MercuryStatus | null {
  const atMs = Date.parse(`${date}T12:00:00.000Z`);
  try {
    const status = mercuryStatusFromStations(loadSkyStationsCatalog().stations, atMs);
    if (status) return status;
  } catch {
    /* fall through to the secondary file */
  }
  try {
    return mercuryStatusFromStations(
      mercuryStationsFromSkyEvents(loadSkyEvents().events),
      atMs,
    );
  } catch {
    return null;
  }
}

/**
 * Moon half reuses loadMoonPhaseWidgetData (same snapshot as /widgets/moon-phase
 * and /astrology/moon-phase). Mercury half uses the same station rule as the
 * retrogrades pages, evaluated at noon UTC of the same civil date.
 */
export async function loadSkyStatusWidgetData(): Promise<SkyStatusWidgetData> {
  // The moon half needs the sky API; Mercury reads local files, so one failing
  // must not blank the other.
  let moon: MoonPhaseWidgetData;
  try {
    moon = await loadMoonPhaseWidgetData();
  } catch {
    moon = {
      status: "error",
      date: todayUtcDate(),
      message: "Moon phase is unavailable right now.",
    };
  }
  const date = moon.date || todayUtcDate();
  return { date, moon, mercury: loadMercuryStatus(date) };
}
