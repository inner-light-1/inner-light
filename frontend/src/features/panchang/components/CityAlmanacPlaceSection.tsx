// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import type { AlmanacCity } from "@/shared/config/cities";
import {
  formatCivilTimeShort,
  formatMinutesAsHours,
  type CityYearAlmanacStats,
} from "@/features/panchang/lib/cityYearAlmanacStats";

type CityAlmanacPlaceSectionProps = {
  current: "panchang" | "choghadiya";
  city: AlmanacCity;
  stats: CityYearAlmanacStats | null;
};

function formatCoord(value: number, pos: "lat" | "lon"): string {
  const abs = Math.abs(value).toFixed(2);
  if (pos === "lat") return `${abs}°${value >= 0 ? "N" : "S"}`;
  return `${abs}°${value >= 0 ? "E" : "W"}`;
}

const GUIDE_LINKS = [
  { href: "/learn/panchang", label: "What is Panchang?" },
  { href: "/learn/tithi", label: "Tithi" },
  { href: "/learn/rahu-kala", label: "Rahu Kaal" },
  { href: "/learn/choghadiya", label: "Choghadiya" },
] as const;

export function CityAlmanacPlaceSection({ current, city, stats }: CityAlmanacPlaceSectionProps) {
  const hubHref = current === "panchang" ? "/panchang" : "/panchang/choghadiya";
  const hubLabel = current === "panchang" ? "Panchang hub" : "Choghadiya hub";

  return (
    <section className="max-w-3xl space-y-4 border border-outline-variant bg-surface-container-lowest p-5">
      <h2 className="font-serif text-title-lg text-on-surface">Panchang in {city.name}</h2>
      <dl className="grid grid-cols-1 gap-3 text-body-md text-on-surface-variant sm:grid-cols-2">
        <div>
          <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">Latitude</dt>
          <dd>{city.latitude.toFixed(4)}°</dd>
        </div>
        <div>
          <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">Longitude</dt>
          <dd>{city.longitude.toFixed(4)}°</dd>
        </div>
        <div>
          <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">Time zone</dt>
          <dd>{city.timezone}</dd>
        </div>
        {stats ? (
          <>
            <div>
              <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">
                Day length ({stats.year})
              </dt>
              <dd>
                {formatMinutesAsHours(stats.shortestDayMinutes)} to{" "}
                {formatMinutesAsHours(stats.longestDayMinutes)}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">
                Sunrise range ({stats.year})
              </dt>
              <dd>
                {formatCivilTimeShort(stats.earliestSunrise)} to{" "}
                {formatCivilTimeShort(stats.latestSunrise)}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm uppercase tracking-wider text-secondary">
                Rahu Kaal length ({stats.year})
              </dt>
              <dd>
                {formatMinutesAsHours(stats.minRahuMinutes)} to{" "}
                {formatMinutesAsHours(stats.maxRahuMinutes)}
              </dd>
            </div>
          </>
        ) : null}
      </dl>
      <p className="text-body-md leading-relaxed text-on-surface-variant">
        Sunrise, sunset, and the eight daylight segments that define Rahu Kaal and Choghadiya are computed for{" "}
        {city.name} at {formatCoord(city.latitude, "lat")}, {formatCoord(city.longitude, "lon")} in {city.timezone}, so clock
        times differ from cities on another meridian or latitude even when the calendar date matches.
      </p>
      <p className="text-body-md leading-relaxed text-on-surface-variant">
        Tithi and other limbs are named for local sunrise, so a place with an earlier or later sun can show a
        different limb than a city hundreds of kilometres away on the same civil morning.
      </p>
      {!stats ? (
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          Day-length, sunrise, and Rahu Kaal duration ranges for the calendar year are derived from sampled daily
          almanac rows for these coordinates and appear here once that data is available.
        </p>
      ) : null}
      <nav aria-label="Panchang guides" className="flex flex-col gap-2 pt-2 text-body-md">
        {GUIDE_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="text-primary hover:text-primary-container">
            {link.label}
          </Link>
        ))}
        <Link href={hubHref} className="text-primary hover:text-primary-container">
          {hubLabel}
        </Link>
      </nav>
    </section>
  );
}
