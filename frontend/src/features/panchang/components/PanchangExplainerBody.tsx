// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

type PanchangExplainerBodyProps = {
  citySlug: string;
};

export function PanchangExplainerBody({ citySlug }: PanchangExplainerBodyProps) {
  return (
    <>
      <p>
        Panchang means five limbs. Tithi is the lunar day from the angle between the Sun and Moon (12
        degrees per tithi). Vara is the weekday. Nakshatra is the Moon&apos;s mansion among 27 (from
        sidereal longitude). Yoga is another combined Sun-Moon angle; Karana is half of a Tithi. Inner
        Light names each limb at local sunrise for the city, date, and time zone on this page, using
        Swiss Ephemeris sky positions for that latitude and longitude.
      </p>
      <p>
        The results table above is that sunrise snapshot plus when limbs change through the civil day,
        with local sunrise and sunset. Electional rows such as Rahu Kaal and Abhijit Muhurta come from
        the same sunrise-to-sunset divisions, so clock times always track this place, not a generic
        almanac.
      </p>
      <p>
        <strong className="font-medium text-on-surface">Use it today:</strong> note the active Tithi
        and Nakshatra in the table, then open{" "}
        <Link href="/panchang/rahu-kaal" className="text-primary hover:text-primary-container">
          Rahu Kaal
        </Link>{" "}
        for the same date and compare it with{" "}
        <Link
          href={`/panchang/${citySlug}`}
          className="text-primary hover:text-primary-container"
        >
          this city&apos;s Panchang
        </Link>{" "}
        before you schedule something that tradition treats as a fresh start.
      </p>
    </>
  );
}
