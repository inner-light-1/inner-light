// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import type { CityDepth } from "@/features/panchang/lib/cityDepth";
import type { CityDepthTables } from "@/features/panchang/lib/cityDepthTables";
import { FaqList } from "@/features/content/components/FaqList";

type CityAlmanacDepthSectionProps = {
  cityName: string;
  depth?: CityDepth | null;
  tables?: CityDepthTables | null;
};

/** Unique local guide block for indexable Panchang city pages. */
export function CityAlmanacDepthSection({
  cityName,
  depth,
  tables,
}: CityAlmanacDepthSectionProps) {
  return (
    <section className="max-w-3xl space-y-6">
      <h2 className="font-serif text-title-lg text-on-surface">Local guide for {cityName}</h2>

      {tables?.latitudeTimezoneNote ? (
        <div className="space-y-3">
          <h3 className="font-serif text-headline-sm text-on-surface">
            Latitude, longitude and time zone
          </h3>
          <p className="text-body-md leading-relaxed text-on-surface-variant">
            {tables.latitudeTimezoneNote}
          </p>
        </div>
      ) : null}

      {tables && tables.forecast30.length > 0 ? (
        <div className="space-y-3">
          <h3 className="font-serif text-headline-sm text-on-surface">
            Next 30 days — sunrise, sunset, Rahu Kaal and Choghadiya
          </h3>
          <p className="text-body-md leading-relaxed text-on-surface-variant">
            Values are computed by the Inner Light panchang engine for {cityName} (Swiss Ephemeris
            longitudes; local sunrise and sunset). Day and night Choghadiya names are listed in
            watch order for each civil date.
          </p>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-body-sm text-on-surface">
              <thead>
                <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Day</th>
                  <th className="px-3 py-2">Sunrise</th>
                  <th className="px-3 py-2">Sunset</th>
                  <th className="px-3 py-2">Rahu Kaal</th>
                  <th className="px-3 py-2">Day Choghadiya</th>
                  <th className="px-3 py-2">Night Choghadiya</th>
                </tr>
              </thead>
              <tbody>
                {tables.forecast30.map((row) => (
                  <tr key={row.date} className="border-b border-outline-variant/70 align-top">
                    <td className="px-3 py-2 font-mono text-label-sm whitespace-nowrap">{row.date}</td>
                    <td className="px-3 py-2">{row.weekday}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">{row.sunrise}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">{row.sunset}</td>
                    <td className="px-3 py-2 font-mono text-label-sm whitespace-nowrap">{row.rahuKaal}</td>
                    <td className="px-3 py-2 text-on-surface-variant">{row.dayChoghadiya}</td>
                    <td className="px-3 py-2 text-on-surface-variant">{row.nightChoghadiya}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            Source: Inner Light panchang API for this city&apos;s coordinates — same engine as the
            live calculator above. Cross-check a single sunrise against a Swiss Ephemeris viewer if
            you need an independent audit.
          </p>
        </div>
      ) : null}

      {depth ? (
      <div className="space-y-3">
        <h3 className="font-serif text-headline-sm text-on-surface">Local time zone</h3>
        <p className="text-body-md leading-relaxed text-on-surface-variant">{depth.timezone}</p>
      </div>
      ) : null}

      {depth ? (
      <div className="space-y-3">
        <h3 className="font-serif text-headline-sm text-on-surface">Sunrise, sunset and the Panchang</h3>
        <p className="text-body-md leading-relaxed text-on-surface-variant">{depth.sunriseSunset}</p>
      </div>
      ) : null}

      {tables && tables.months.length > 0 ? (
        <div className="space-y-3">
          <h3 className="font-serif text-headline-sm text-on-surface">
            Mid-month day length for {tables.year}
          </h3>
          <p className="text-body-md leading-relaxed text-on-surface-variant">
            Sunrise, sunset, day length and Rahu Kaal length on the 15th of each month for {cityName}.
          </p>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-body-sm text-on-surface">
              <thead>
                <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
                  <th className="px-3 py-2">Month</th>
                  <th className="px-3 py-2">Sunrise</th>
                  <th className="px-3 py-2">Sunset</th>
                  <th className="px-3 py-2">Day length</th>
                  <th className="px-3 py-2">Rahu Kaal</th>
                </tr>
              </thead>
              <tbody>
                {tables.months.map((row) => (
                  <tr key={row.date} className="border-b border-outline-variant/70">
                    <td className="px-3 py-2">{row.month}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">{row.sunrise}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">{row.sunset}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">{row.dayLength}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">{row.rahuLength}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tables && tables.week.length > 0 ? (
        <div className="space-y-3">
          <h3 className="font-serif text-headline-sm text-on-surface">Next seven days</h3>
          <p className="text-body-md leading-relaxed text-on-surface-variant">
            Sunrise, Rahu Kaal, Abhijit Muhurta and dawn Tithi for {cityName}.
          </p>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-body-sm text-on-surface">
              <thead>
                <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Day</th>
                  <th className="px-3 py-2">Sunrise</th>
                  <th className="px-3 py-2">Rahu Kaal</th>
                  <th className="px-3 py-2">Abhijit</th>
                  <th className="px-3 py-2">Tithi</th>
                </tr>
              </thead>
              <tbody>
                {tables.week.map((row) => (
                  <tr key={row.date} className="border-b border-outline-variant/70">
                    <td className="px-3 py-2 font-mono text-label-sm">{row.date}</td>
                    <td className="px-3 py-2">{row.weekday}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">{row.sunrise}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">{row.rahuKaal}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">{row.abhijit}</td>
                    <td className="px-3 py-2">{row.tithi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tables && tables.festivals.length > 0 ? (
        <div className="space-y-3">
          <h3 className="font-serif text-headline-sm text-on-surface">Festival windows next 90 days</h3>
          <p className="text-body-md leading-relaxed text-on-surface-variant">
            Festival timings for {cityName} from the site festival guides.
          </p>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-body-sm text-on-surface">
              <thead>
                <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
                  <th className="px-3 py-2">Festival</th>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Window</th>
                </tr>
              </thead>
              <tbody>
                {tables.festivals.map((row) => (
                  <tr key={`festival-${row.title}-${row.date}`} className="border-b border-outline-variant/70 align-top">
                    <td className="px-3 py-2">
                      <Link href={row.href} className="text-primary hover:text-primary-container">
                        {row.title}
                      </Link>
                    </td>
                    <td className="px-3 py-2 font-mono text-label-sm">{row.date}</td>
                    <td className="px-3 py-2 text-on-surface-variant">{row.window}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {depth ? (
        <>
          <div className="space-y-3">
            <h3 className="font-serif text-headline-sm text-on-surface">Rahu Kaal in this city</h3>
            <p className="text-body-md leading-relaxed text-on-surface-variant">{depth.rahuKaal}</p>
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-headline-sm text-on-surface">Choghadiya windows here</h3>
            <p className="text-body-md leading-relaxed text-on-surface-variant">{depth.choghadiya}</p>
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-headline-sm text-on-surface">How to use today</h3>
            <p className="text-body-md leading-relaxed text-on-surface-variant">{depth.howToUse}</p>
          </div>

          {depth.faq.length > 0 ? (
            <FaqList
              heading={`Common questions for ${cityName}`}
              items={depth.faq.map((item) => ({ question: item.q, answer: item.a }))}
            />
          ) : null}
        </>
      ) : null}
    </section>
  );
}
