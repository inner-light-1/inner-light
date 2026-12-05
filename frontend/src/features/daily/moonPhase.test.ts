// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { PHASE_DISPLAY_NAMES, phaseKeyFromElongation } from "@/lib/horoscope/phaseKey";

import {
  SYNODIC_MONTH_DAYS,
  lunarAgeDays,
  moonElongation,
  moonIllumination,
  moonPhaseFromElongation,
  moonPhaseFromLongitudes,
  nextMajorMoonPhase,
} from "./moonPhase";

describe("moonElongation", () => {
  it("wraps moon minus sun into 0–360", () => {
    assert.equal(moonElongation(0, 10), 10);
    assert.equal(moonElongation(350, 10), 20);
    assert.equal(moonElongation(10, 350), 340);
  });
});

describe("moonPhaseFromElongation", () => {
  it("uses the same name as the horoscope phase table", () => {
    for (const elongation of [0, 9.9, 10, 45, 80, 90, 100, 135, 170, 180, 190, 225, 260, 270, 280, 315, 350, 359.9]) {
      assert.equal(
        moonPhaseFromElongation(elongation),
        PHASE_DISPLAY_NAMES[phaseKeyFromElongation(elongation)],
      );
    }
  });
});

describe("illumination, age, next major phase", () => {
  it("is dark at New and full at opposition", () => {
    assert.equal(moonIllumination(0), 0);
    assert.ok(Math.abs(moonIllumination(180) - 1) < 1e-10);
    assert.ok(Math.abs(moonIllumination(90) - 0.5) < 1e-10);
  });

  it("ages from 0 at New toward a synodic month at 360", () => {
    assert.equal(lunarAgeDays(0), 0);
    assert.ok(Math.abs(lunarAgeDays(180) - SYNODIC_MONTH_DAYS / 2) < 1e-6);
  });

  it("names the next quarter after the current elongation", () => {
    assert.equal(nextMajorMoonPhase(1).name, "First Quarter");
    assert.equal(nextMajorMoonPhase(91).name, "Full Moon");
    assert.equal(nextMajorMoonPhase(181).name, "Last Quarter");
    assert.equal(nextMajorMoonPhase(271).name, "New Moon");
  });
});

describe("moonPhaseFromLongitudes — known lunations", () => {
  it("2024-04-08 total solar eclipse is New (Sun and Moon conjunct)", () => {
    // Approximate tropical longitudes at the eclipse (Aries).
    assert.equal(moonPhaseFromLongitudes(18.5, 18.5), "New Moon");
  });

  it("2024-03-25 Full Moon is opposition", () => {
    assert.equal(moonPhaseFromLongitudes(5, 185), "Full Moon");
  });

  it("2024-04-15 First Quarter is 90° elongation", () => {
    assert.equal(moonPhaseFromLongitudes(25, 115), "First Quarter");
  });

  it("2024-04-01 Last Quarter is 270° elongation", () => {
    assert.equal(moonPhaseFromLongitudes(12, 282), "Last Quarter");
  });
});
