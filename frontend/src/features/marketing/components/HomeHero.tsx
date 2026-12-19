// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { HomeChartForm } from "@/features/marketing/components/HomeChartForm";

const STANDARD_CHIPS = [
  "High-precision ephemeris",
  "Lahiri ayanamsha",
  "Chaldean",
  "Pythagorean",
] as const;

/** Home hero: editorial column plus natal form card. */
export function HomeHero() {
  return (
    <section className="celestial-hero grid grid-cols-1 items-start gap-10 pt-2 lg:grid-cols-12 lg:gap-12">
      <div className="space-y-6 lg:col-span-7">
        <h1 className="font-display-lg text-display-lg-mobile text-ink-primary md:text-display-lg">
          Your chart, calculated exactly.
        </h1>
        <p className="max-w-xl font-body-lg text-body-lg leading-relaxed text-ink-secondary">
          Enter a birth date, place, or name and Inner Light returns the actual calculation. Western
          natal charts, Vedic Kundli, horoscopes, Panchang, and numerology share one ephemeris.
        </p>
        <div className="space-y-2.5 pt-2">
          <div className="font-label-caps text-label-caps uppercase tracking-wider text-ink-muted">
            Standards Applied
          </div>
          <ul className="flex flex-wrap items-center gap-2">
            {STANDARD_CHIPS.map((label, index) => (
              <li key={label}>
                <span
                  className={
                    index < 2
                      ? "il-chip celestial-badge"
                      : "il-chip celestial-badge bg-surface-container-low text-ink-secondary"
                  }
                >
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center gap-4 rounded-xl bg-surface-container-low p-4 font-body-sm text-body-sm text-ink-secondary">
          <GlobeIcon />
          <p className="leading-normal">
            Calculations reconcile both the tropical system and sidereal zodiac using Swiss Ephemeris
            algorithms.
          </p>
        </div>
      </div>
      <div className="lg:col-span-5">
        <HomeChartForm />
      </div>
    </section>
  );
}

function GlobeIcon() {
  return (
    <svg className="h-[22px] w-[22px] shrink-0 text-primary" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 12h18M12 3c2.5 2.5 3.75 5.5 3.75 9S14.5 18.5 12 21c-2.5-2.5-3.75-5.5-3.75-9S9.5 5.5 12 3Z" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
