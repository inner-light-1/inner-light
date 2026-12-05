// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  FESTIVAL_DISPLAY_NAMES,
  FESTIVAL_RULE_LABELS,
  observeFestivalCivilDate,
  type FestivalId,
} from "@/features/guides/lib/observeFestivalCivilDate";
import { formatCivilClock } from "@/features/panchang/lib/civilTime";

const BLOG_CITIES = [
  "new-york",
  "chicago",
  "houston",
  "los-angeles",
  "toronto",
  "london",
  "dubai",
  "sydney",
  "delhi",
  "mumbai",
] as const;

const SEASON: FestivalId[] = [
  "dhanteras",
  "naraka-chaturdashi",
  "diwali",
  "govardhan-puja",
  "bhai-dooj",
];

function formatLongDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function formatTithiBound(isoLocal: string): string {
  if (!isoLocal) return "n/a";
  const [datePart, timePart] = isoLocal.split("T");
  if (!datePart || !timePart) return isoLocal;
  const clock = formatCivilClock(timePart.length === 5 ? `${timePart}:00` : timePart);
  const [, m, d] = datePart.split("-");
  return `${Number(d)} ${monthShort(Number(m))} ${clock}`;
}

function monthShort(month: number): string {
  return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
    month - 1
  ];
}

function cityLabel(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/** Blog / guide tables driven by observeFestivalCivilDate (engine classical rules). */
export function DiwaliFestivalTables() {
  const delhi = {
    dhanteras: observeFestivalCivilDate("dhanteras", "delhi"),
    diwali: observeFestivalCivilDate("diwali", "delhi"),
  };

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="font-serif text-headline-sm text-on-surface">Key dates (Delhi reference)</h2>
        <p className="text-body-md text-on-surface-variant">
          Each city uses the same classical rule on its own local clock. The table lists the Delhi
          civil dates; city rows below show local sunset and the Pradosh window where the evening
          rule applies.
        </p>
        <p className="text-body-sm text-on-surface-variant">{FESTIVAL_RULE_LABELS.dhanteras}. {FESTIVAL_RULE_LABELS.diwali}.</p>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-body-sm">
            <thead>
              <tr className="border-b border-outline-variant">
                <th className="px-3 py-2">Event</th>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Tithi window (local)</th>
              </tr>
            </thead>
            <tbody>
              {SEASON.map((id) => {
                const row = observeFestivalCivilDate(id, "delhi");
                return (
                  <tr key={id} className="border-b border-outline-variant/70">
                    <td className="px-3 py-2">{FESTIVAL_DISPLAY_NAMES[id]}</td>
                    <td className="px-3 py-2">{formatLongDate(row.date)}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">
                      {formatTithiBound(row.tithiStart)} to {formatTithiBound(row.tithiEnd)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-headline-sm text-on-surface">
          Lakshmi Puja by city ({formatLongDate(delhi.diwali.date)})
        </h2>
        <p className="text-body-md text-on-surface-variant">
          Rule: {FESTIVAL_RULE_LABELS.diwali}. Local sunset and Pradosh window from the engine for
          each city.
        </p>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-body-sm">
            <thead>
              <tr className="border-b border-outline-variant">
                <th className="px-3 py-2">City</th>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Sunset</th>
                <th className="px-3 py-2">Pradosh window</th>
                <th className="px-3 py-2">Amavasya runs</th>
              </tr>
            </thead>
            <tbody>
              {BLOG_CITIES.map((slug) => {
                const row = observeFestivalCivilDate("diwali", slug);
                return (
                  <tr key={slug} className="border-b border-outline-variant/70">
                    <td className="px-3 py-2">{cityLabel(slug)}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">{row.date}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">
                      {row.sunset ? formatCivilClock(row.sunset) : "n/a"}
                    </td>
                    <td className="px-3 py-2">{row.pradoshWindow ?? "n/a"}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">
                      {formatTithiBound(row.tithiStart)} to {formatTithiBound(row.tithiEnd)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-headline-sm text-on-surface">
          Dhanteras by city ({formatLongDate(delhi.dhanteras.date)})
        </h2>
        <p className="text-body-md text-on-surface-variant">
          Rule: {FESTIVAL_RULE_LABELS.dhanteras}. Same engine path as the Dhanteras guide and city
          panchang pages.
        </p>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-body-sm">
            <thead>
              <tr className="border-b border-outline-variant">
                <th className="px-3 py-2">City</th>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Sunset</th>
                <th className="px-3 py-2">Pradosh window</th>
              </tr>
            </thead>
            <tbody>
              {BLOG_CITIES.map((slug) => {
                const row = observeFestivalCivilDate("dhanteras", slug);
                return (
                  <tr key={slug} className="border-b border-outline-variant/70">
                    <td className="px-3 py-2">{cityLabel(slug)}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">{row.date}</td>
                    <td className="px-3 py-2 font-mono text-label-sm">
                      {row.sunset ? formatCivilClock(row.sunset) : "n/a"}
                    </td>
                    <td className="px-3 py-2">{row.pradoshWindow ?? "n/a"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-headline-sm text-on-surface">Five-day season by city</h2>
        <p className="text-body-md text-on-surface-variant">
          Naraka Chaturdashi uses the pre-sunrise abhyang snan window. Govardhan Puja uses Pratipada
          in Pratahkala. Bhai Dooj uses Dwitiya in Aparahna. Dates can differ by one day outside India.
        </p>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-body-sm">
            <thead>
              <tr className="border-b border-outline-variant">
                <th className="px-3 py-2">City</th>
                {SEASON.map((id) => (
                  <th key={id} className="px-3 py-2">
                    {FESTIVAL_DISPLAY_NAMES[id]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BLOG_CITIES.map((slug) => (
                <tr key={slug} className="border-b border-outline-variant/70">
                  <td className="px-3 py-2">{cityLabel(slug)}</td>
                  {SEASON.map((id) => (
                    <td key={id} className="px-3 py-2 font-mono text-label-sm">
                      {observeFestivalCivilDate(id, slug).date}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
