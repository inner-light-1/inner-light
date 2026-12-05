// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { SkyStationEvent } from "@/features/sky/lib/skyStationsCatalog";
import {
  filterStationsByYear,
  filterMoonPhasesByYear,
  utcYearFromIso,
} from "@/features/sky/lib/transitCalendar";

const SAMPLE: SkyStationEvent[] = [
  {
    planet: "mercury",
    event: "stations retrograde",
    utc: "2026-02-26T06:48Z",
    sign: "Pisces",
    degree: 22,
    minute: 33,
  },
  {
    planet: "mercury",
    event: "stations direct",
    utc: "2027-03-20T19:33Z",
    sign: "Aries",
    degree: 8,
    minute: 29,
  },
  {
    planet: "venus",
    event: "stations retrograde",
    utc: "2028-07-01T12:00Z",
    sign: "Leo",
    degree: 1,
    minute: 0,
  },
];

describe("transitCalendar year filters", () => {
  it("reads UTC calendar year from ISO stamps", () => {
    assert.equal(utcYearFromIso("2026-12-31T23:59Z"), 2026);
    assert.equal(utcYearFromIso("2027-01-01T00:00Z"), 2027);
  });

  it("filterStationsByYear keeps one year and sorts by time", () => {
    const rows = filterStationsByYear(SAMPLE, 2026);
    assert.equal(rows.length, 1);
    assert.equal(rows[0]!.utc, "2026-02-26T06:48Z");
  });

  it("filterMoonPhasesByYear keeps one year", () => {
    const phases = filterMoonPhasesByYear(
      [
        { phase: "new moon", utc: "2026-01-15T12:00Z", moon: "Capricorn" },
        { phase: "full moon", utc: "2027-06-01T12:00Z", moon: "Sagittarius" },
      ],
      2027,
    );
    assert.equal(phases.length, 1);
    assert.equal(phases[0]!.phase, "full moon");
  });
});
