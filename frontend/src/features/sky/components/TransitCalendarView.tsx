// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { AuthorByline } from "@/features/marketing/components/AuthorByline";
import {
  formatDegreeMinute,
  titleCasePlanet,
  type SkyMoonPhaseEvent,
  type SkyStationEvent,
} from "@/features/sky/lib/skyStationsCatalog";
import {
  filterMoonPhasesByYear,
  formatStationUtc,
  stationEventLabel,
  stationsByPlanetForYear,
  TRANSIT_CALENDAR_YEARS,
} from "@/features/sky/lib/transitCalendar";
import { skyEventsFileExists } from "@/features/sky/lib/skyEvents";
import { PageAd } from "@/shared/components/PageAd";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { transitCalendarJsonLd } from "@/lib/seo/jsonld";

type TransitCalendarViewProps = {
  stations: SkyStationEvent[];
  moonPhases: SkyMoonPhaseEvent[];
  catalogNote?: string;
  dataLabel: string;
  dateModified: string;
};

function MoonPhaseTable({ rows }: { rows: SkyMoonPhaseEvent[] }) {
  if (!rows.length) return null;
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse text-left text-body-sm text-on-surface">
        <thead>
          <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
            <th className="px-3 py-2">Phase</th>
            <th className="px-3 py-2">UTC</th>
            <th className="px-3 py-2">Moon sign</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.phase}-${row.utc}`} className="border-b border-outline-variant/70 align-top">
              <td className="px-3 py-3 capitalize text-on-surface">{row.phase}</td>
              <td className="px-3 py-3 font-mono text-label-sm">{formatStationUtc(row.utc)}</td>
              <td className="px-3 py-3 text-on-surface-variant">{row.moon}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TransitCalendarView({
  stations,
  moonPhases,
  catalogNote,
  dataLabel,
  dateModified,
}: TransitCalendarViewProps) {
  const jsonLd = transitCalendarJsonLd(dateModified);
  const showCalendar2027 = skyEventsFileExists();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={jsonLd} />
      <header className="max-w-3xl">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">Sky calendar</p>
        <h1 className="mt-2 font-serif text-display-lg text-on-surface">
          Planetary transit calendar 2026-2028
        </h1>
        <AuthorByline className="mt-3 normal-case tracking-normal" />
        <p className="mt-4 text-body-md text-on-surface-variant">
          Retrograde and direct stations for Mercury through Pluto, plus new and full moons, with exact
          UTC times, tropical sign, and degree at station. Rows are taken from the site sky catalog (
          <code className="font-mono text-label-sm">{dataLabel}</code>
          ){catalogNote ? ` (${catalogNote})` : ""}.
        </p>
        <p className="mt-4 text-body-md text-on-surface-variant">
          For motion on today&apos;s date, see{" "}
          <Link href="/astrology/retrogrades-today" className="text-primary hover:text-primary-container">
            retrogrades today
          </Link>
          {showCalendar2027 ? (
            <>
              {" "}
              or the{" "}
              <Link href="/astrology/calendar-2027" className="text-primary hover:text-primary-container">
                2027 festival and eclipse calendar
              </Link>
            </>
          ) : null}
          . Moon illumination day to day is on{" "}
          <Link href="/astrology/moon-phase" className="text-primary hover:text-primary-container">
            moon phase today
          </Link>
          .
        </p>
      </header>

      <PageAd slot="upper" />

      {TRANSIT_CALENDAR_YEARS.map((year) => {
        const planetGroups = stationsByPlanetForYear(stations, year);
        const phases = filterMoonPhasesByYear(moonPhases, year);
        if (!planetGroups.length && !phases.length) return null;
        return (
          <section key={year} className="flex flex-col gap-8">
            <h2 className="font-serif text-headline-md text-on-surface">{year}</h2>
            {planetGroups.map(({ planet, rows }) => (
              <div key={`${year}-${planet}`}>
                <h3 className="font-serif text-headline-sm text-on-surface">{titleCasePlanet(planet)}</h3>
                <div className="table-wrap mt-4">
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">Event</th>
                        <th scope="col">UTC</th>
                        <th scope="col">Sign</th>
                        <th scope="col">Degree</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={`${row.planet}-${row.event}-${row.utc}`}>
                          <td>{stationEventLabel(row.event)}</td>
                          <td className="font-mono text-label-sm">{formatStationUtc(row.utc)}</td>
                          <td>{row.sign}</td>
                          <td>{formatDegreeMinute(row.degree, row.minute)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
            {phases.length ? (
              <div>
                <h3 className="font-serif text-headline-sm text-on-surface">Moon phases</h3>
                <div className="mt-4">
                  <MoonPhaseTable rows={phases} />
                </div>
              </div>
            ) : null}
          </section>
        );
      })}

      <section className="max-w-3xl border border-outline-variant bg-surface-container-lowest px-4 py-6">
        <h2 className="font-serif text-headline-sm text-on-surface">How these dates are calculated</h2>
        <p className="mt-3 text-body-md text-on-surface-variant">
          Station times are geocentric apparent longitudes in the tropical zodiac, computed with Swiss
          Ephemeris (Moshier ephemeris) and stored in the site sky catalog. No dates on this page are
          hand-entered or estimated beyond that file.
        </p>
        <p className="mt-3 text-body-md text-on-surface-variant">
          For ephemeris choices, ayanamsa handling on Vedic pages, and how live daily sky differs from
          this precomputed list, read the{" "}
          <Link href="/methodology" className="text-primary hover:text-primary-container">
            methodology
          </Link>
          .
        </p>
      </section>

      <PageAd slot="lower" />
    </main>
  );
}
