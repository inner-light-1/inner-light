// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatMinutesAsHours, normalizeDurationLabel } from "./durationFormat";

describe("formatMinutesAsHours", () => {
  it("keeps ordinary hour and minute pairs", () => {
    assert.equal(formatMinutesAsHours(63), "1 h 3 min");
    assert.equal(formatMinutesAsHours(119), "1 h 59 min");
    assert.equal(formatMinutesAsHours(8 * 60 + 28), "8 h 28 min");
  });

  it("rolls 60 minutes into the next hour", () => {
    assert.equal(formatMinutesAsHours(120), "2 h 0 min");
    assert.equal(formatMinutesAsHours(119.6), "2 h 0 min");
    assert.equal(formatMinutesAsHours(59.6), "1 h 0 min");
    assert.equal(formatMinutesAsHours(12 * 60 * (1 / 8)), "1 h 30 min");
    assert.equal(formatMinutesAsHours(16 * 60 * (1 / 8) - 0.1), "2 h 0 min");
  });

  it("handles zero and sub-minute values", () => {
    assert.equal(formatMinutesAsHours(0), "0 h 0 min");
    assert.equal(formatMinutesAsHours(0.4), "0 h 0 min");
    assert.equal(formatMinutesAsHours(0.6), "0 h 1 min");
  });
});

describe("normalizeDurationLabel", () => {
  it("rolls labels that already say 60 min into the next hour", () => {
    assert.equal(normalizeDurationLabel("1 h 60 min"), "2 h 0 min");
    assert.equal(normalizeDurationLabel("about 1 h 60 min on longer days"), "about 2 h 0 min on longer days");
    assert.equal(normalizeDurationLabel("9 h 60 min"), "10 h 0 min");
  });
});
