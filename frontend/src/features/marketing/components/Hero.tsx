// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

const CALLOUTS = [
  {
    title: "Date, time, and place",
    body: "The date places the planets. Time and location set the horizon, so Lagna and the houses can be drawn.",
  },
  {
    title: "Two systems, one birth",
    body: "A Vedic D1 Kundli in North, South, or East Indian style, and a Western natal wheel from the same details.",
  },
  {
    title: "Sidereal and tropical",
    body: "Vedic positions use the sidereal zodiac (Lahiri when selected). The Western tab uses the tropical zodiac.",
  },
] as const;

type HeroProps = {
  cta?: { href: string; label: string };
};

export function Hero({ cta }: HeroProps) {
  return (
    <section className="flex flex-col gap-6">
      <div className="max-w-3xl">
        <h1 className="font-serif text-display-lg text-on-surface">Vedic Birth Chart (Kundli)</h1>
        <p className="mt-4 text-body-md text-on-surface-variant">
          A birth chart is a map of the sky at a particular moment and place. The date determines
          the planetary positions. The time and location establish the horizon and the houses. The
          system you read — Vedic or Western — decides how those positions are named and drawn.
          Enter the details below for a D1 Kundli and a tropical natal chart calculated from that
          birth data.
        </p>
        {cta ? (
          <Link
            href={cta.href}
            className="mt-6 inline-flex rounded-xl bg-primary px-6 py-2.5 text-label-sm text-on-primary transition-colors hover:bg-[var(--il-accent-dark)]"
          >
            {cta.label}
          </Link>
        ) : null}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {CALLOUTS.map((item) => (
          <div
            key={item.title}
            className="flex flex-col gap-2 border border-outline-variant bg-surface-container-low p-4"
          >
            <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
              {item.title}
            </p>
            <p className="text-body-sm text-on-surface-variant">{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
