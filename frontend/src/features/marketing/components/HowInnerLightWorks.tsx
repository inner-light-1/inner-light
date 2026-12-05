// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

const FIRST_SENTENCE =
  "Every coordinate on Inner Light is calculated for the date, time, and place you enter — not a look-up table of canned interpretations.";

function EphemerisSeal() {
  return (
    <div className="mt-8 border-t border-surface-container-highest pt-6">
      <p className="font-serif text-headline-sm text-on-surface">Astronomical ephemeris</p>
      <p className="mt-2 font-mono text-body-sm leading-relaxed text-secondary">
        High-precision planetary positions with the Lahiri ayanamsha available for the sidereal
        frame used in Vedic astrology.
      </p>
      <p className="mt-3 text-body-sm text-on-surface-variant">
        <Link href="/about" className="text-primary hover:text-primary-container">
          About Inner Light
        </Link>
        {" — Swiss Ephemeris, classical rules, and what this tool is (and isn\u2019t)."}
      </p>
    </div>
  );
}

function CanonProse() {
  return (
    <div className="flex flex-col gap-5 text-body-md leading-relaxed text-on-surface">
      <p>
        Planetary positions come from astronomical ephemeris data for the selected date, time, and
        location. Vedic charts use the Lahiri ayanamsha when that option is selected, so the
        sidereal frame matches the standard most widely used in Indian astrology. Western charts
        use the tropical zodiac, counted from the equinoxes.
      </p>
      <p>
        Panchang and Choghadiya timings are local. Sunrise, sunset, and the windows counted from
        them belong to the coordinates you enter, not to a single national clock. Numerology uses
        the name and dates you submit, in either the Pythagorean or Chaldean letter system.
      </p>
      <p className="text-on-surface-variant">
        Traditional terms such as Lagna, Tithi, and Nakshatra are kept where they are the right
        names, with English beside them. The interpretive notes on each page describe how those
        systems have been read; they are not laboratory claims, and they are not a substitute for
        the chart in front of you.
      </p>

      <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
        <div className="rounded-lg border border-surface-container-highest bg-surface-container-lowest p-4">
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
            Sidereal coordinates
          </p>
          <p className="mt-1 font-serif text-headline-sm text-on-surface">Lahiri ayanamsha</p>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            The sidereal frame for Vedic charts when that option is selected.
          </p>
        </div>
        <div className="rounded-lg border border-surface-container-highest bg-surface-container-lowest p-4">
          <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
            Tropical coordinates
          </p>
          <p className="mt-1 font-serif text-headline-sm text-on-surface">Vernal equinox base</p>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            Western charts counted from the equinoxes, not from a fixed star frame.
          </p>
        </div>
      </div>
    </div>
  );
}

export function HowInnerLightWorks() {
  return (
    <section id="editorial-methods">
      <div className="rounded-2xl border border-surface-container-highest bg-surface-container-low p-6 md:p-8 lg:p-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-4">
            <div>
              <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
                Computational canon
              </p>
              <h2 className="mt-2 font-serif text-headline-md tracking-tight text-on-surface">
                How the calculations are made
              </h2>
              <p className="mt-4 text-body-md text-on-surface-variant">{FIRST_SENTENCE}</p>
            </div>
            {/* Seal stays in the left column on desktop only. */}
            <div className="hidden md:block">
              <EphemerisSeal />
            </div>
          </div>

          {/* Mobile: rest of the section behind Read more, closed by default. */}
          <div className="md:hidden">
            <details>
              <summary className="cursor-pointer list-none font-mono text-label-sm uppercase tracking-wider text-primary marker:content-none [&::-webkit-details-marker]:hidden">
                <span className="inline-flex items-center gap-1.5">
                  Read more
                  <span aria-hidden className="text-secondary">
                    ▾
                  </span>
                </span>
              </summary>
              <div className="mt-6 flex flex-col gap-6">
                <EphemerisSeal />
                <CanonProse />
              </div>
            </details>
          </div>

          {/* Desktop: full prose column unchanged. */}
          <div className="hidden md:block lg:col-span-8">
            <CanonProse />
          </div>
        </div>
      </div>
    </section>
  );
}
