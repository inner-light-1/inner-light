// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";
import { notFound } from "next/navigation";

import type { SkyEvent } from "@/features/sky/lib/skyEvents";
import { PageAd } from "@/shared/components/PageAd";

const KIND_LABEL: Record<SkyEvent["kind"], string> = {
  retrograde: "Retrograde",
  moon: "Moon",
  festival: "Festival",
  eclipse: "Eclipse",
  other: "Sky",
};

type Calendar2027ViewProps = {
  events: SkyEvent[];
  icsHref: string;
};

export function Calendar2027View({ events, icsHref }: Calendar2027ViewProps) {
  if (events.length === 0) notFound();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <header className="max-w-3xl">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">Sky calendar</p>
        <h1 className="mt-2 font-serif text-display-lg text-on-surface">Astrology calendar 2027</h1>
        <p className="mt-4 text-body-md text-on-surface-variant">
          Retrogrades, eclipses, and new/full moons with reference times for US Eastern, US Pacific, UK,
          and Australia Eastern. Times come from{" "}
          <code className="font-mono text-label-sm">data/sky-events.json</code>.
        </p>
        <p className="mt-4">
          <a
            href={icsHref}
            className="inline-flex border border-outline-variant bg-surface-container-lowest px-4 py-2 text-label-sm text-on-surface hover:border-primary"
          >
            Download .ics
          </a>
        </p>
      </header>

      <PageAd slot="upper" />

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-body-sm text-on-surface">
          <thead>
            <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
              <th className="px-3 py-2">Event</th>
              <th className="px-3 py-2">Kind</th>
              <th className="px-3 py-2">US Eastern</th>
              <th className="px-3 py-2">US Pacific</th>
              <th className="px-3 py-2">UK</th>
              <th className="px-3 py-2">Australia Eastern</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.id} className="border-b border-outline-variant/70 align-top">
                <td className="px-3 py-3">
                  <div className="font-medium text-on-surface">{event.title}</div>
                  <div className="mt-1 text-on-surface-variant">{event.summary}</div>
                  {event.href ? (
                    <Link href={event.href} className="mt-2 inline-flex text-primary hover:text-primary-container">
                      Guide
                    </Link>
                  ) : null}
                </td>
                <td className="px-3 py-3 text-on-surface-variant">{KIND_LABEL[event.kind]}</td>
                <td className="px-3 py-3 font-mono text-label-sm">
                  {event.zones?.usEastern ?? event.startsAt}
                </td>
                <td className="px-3 py-3 font-mono text-label-sm">
                  {event.zones?.usPacific ?? "—"}
                </td>
                <td className="px-3 py-3 font-mono text-label-sm">{event.zones?.uk ?? "—"}</td>
                <td className="px-3 py-3 font-mono text-label-sm">
                  {event.zones?.australiaEastern ?? "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <PageAd slot="lower" />
    </main>
  );
}
