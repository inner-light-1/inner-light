// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

// SAMPLE MODULE: long prose strings are placeholders in the public AGPL source.
// Production overlays the original from the private content package (src-content/).
import { loadSkyEvents, type SkyEvent } from "@/features/sky/lib/skyEvents";
import {
  isPlanetRetrogradeOnUtcDate,
  loadSkyStationsCatalog,
} from "@/features/sky/lib/skyStationsCatalog";

const ARTICLE_HREF = "/blog/mercury-retrograde-scorpio-each-sign";

const FALLBACK = {
  preShadow: "2026-10-04T09:09:00.000Z",
  stationRetrograde: "2026-10-24T07:13:00.000Z",
  stationDirect: "2026-11-13T15:54:00.000Z",
  postShadowEnd: "2026-11-30T06:16:00.000Z",
} as const;

export type MercuryBannerPhase = {
  message: string;
  href: string;
};

function eventMs(events: SkyEvent[], id: string, field: "startsAt" | "endsAt"): number | null {
  const row = events.find((event) => event.id === id);
  if (!row) return null;
  const raw = field === "endsAt" ? row.endsAt : row.startsAt;
  if (!raw) return null;
  const ms = Date.parse(raw);
  return Number.isFinite(ms) ? ms : null;
}

function scorpio2026StationMs(): { stationRetrograde: number; stationDirect: number } {
  const stations = loadSkyStationsCatalog()
    .stations.filter(
      (row) =>
        row.planet.toLowerCase() === "mercury" &&
        row.sign.toLowerCase() === "scorpio" &&
        (row.event === "stations retrograde" || row.event === "stations direct") &&
        row.utc.startsWith("2026-"),
    )
    .sort((a, b) => Date.parse(a.utc) - Date.parse(b.utc));
  const stationRetrograde =
    Date.parse(stations.find((row) => row.event === "stations retrograde")?.utc ?? "") ||
    Date.parse(FALLBACK.stationRetrograde);
  const stationDirect =
    Date.parse(
      stations.find(
        (row) => row.event === "stations direct" && Date.parse(row.utc) > stationRetrograde,
      )?.utc ?? "",
    ) || Date.parse(FALLBACK.stationDirect);
  return { stationRetrograde, stationDirect };
}

function resolveBounds(events: SkyEvent[]) {
  const stations = scorpio2026StationMs();
  return {
    preShadow: eventMs(events, "mercury-rx-scorpio-2026-pre-shadow", "startsAt") ?? Date.parse(FALLBACK.preShadow),
    stationRetrograde: stations.stationRetrograde,
    stationDirect: stations.stationDirect,
    postShadowEnd:
      eventMs(events, "mercury-rx-scorpio-2026-post-shadow-end", "startsAt") ??
      Date.parse(FALLBACK.postShadowEnd),
    href:
      events.find((event) => event.id === "mercury-rx-scorpio-2026")?.href?.trim() || ARTICLE_HREF,
  };
}

function formatBannerDay(ms: number): string {
  return new Date(ms).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Banner copy for a UTC civil page date (noon UTC on that date). RX status from stations catalog. */
export function mercuryScorpioBannerForDate(date: string): MercuryBannerPhase | null {
  const at = Date.parse(`${date}T12:00:00.000Z`);
  if (!Number.isFinite(at)) return null;
  const bounds = resolveBounds(loadSkyEvents().events);
  if (at < bounds.preShadow || at >= bounds.postShadowEnd) return null;

  const mercuryRetrograde = isPlanetRetrogradeOnUtcDate("mercury", date);
  if (at < bounds.stationRetrograde && !mercuryRetrograde) {
    return {
      message: `Sample copy ${formatBannerDay(bounds.stationRetrograde)}.`,
      href: bounds.href,
    };
  }
  if (mercuryRetrograde) {
    return {
      message: `Sample copy ${formatBannerDay(bounds.stationDirect)}.`,
      href: bounds.href,
    };
  }
  return {
    message: `Sample copy ${formatBannerDay(bounds.stationDirect)} ${formatBannerDay(bounds.postShadowEnd)}.`,
    href: bounds.href,
  };
}
