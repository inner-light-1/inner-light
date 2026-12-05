// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  durationMinutes,
  formatCivilClock,
  formatTimeWindow,
  parseCivilClock,
  shiftIsoDate,
  windowSegments,
} from "./civilTime";

describe("parseCivilClock", () => {
  it("reads HH:MM:SS", () => {
    assert.deepEqual(parseCivilClock("06:21:14"), { hour24: 6, minute: 21, second: 14 });
  });

  it("strips a trailing offset", () => {
    assert.deepEqual(parseCivilClock("18:34:42Z"), { hour24: 18, minute: 34, second: 42 });
  });

  it("treats 24:00 as midnight", () => {
    assert.deepEqual(parseCivilClock("24:00:00"), { hour24: 0, minute: 0, second: 0 });
  });
});

describe("formatCivilClock", () => {
  it("uses a 12-hour clock and hides zero seconds", () => {
    assert.equal(formatCivilClock("06:21:00"), "6:21 AM");
    assert.equal(formatCivilClock("18:34:42"), "6:34:42 PM");
    assert.equal(formatCivilClock("00:05:00"), "12:05 AM");
    assert.equal(formatCivilClock("12:00:00"), "12:00 PM");
  });
});

describe("formatTimeWindow", () => {
  it("joins start and end", () => {
    assert.equal(formatTimeWindow("07:52:00", "09:24:00"), "7:52 AM – 9:24 AM");
  });
});

describe("windowSegments", () => {
  it("places a daytime window on a 24-hour bar", () => {
    const [segment] = windowSegments("06:00:00", "18:00:00");
    assert.ok(segment);
    assert.equal(segment.startPct, 25);
    assert.equal(segment.widthPct, 50);
  });

  it("splits a window that wraps midnight", () => {
    const segments = windowSegments("22:00:00", "02:00:00");
    assert.equal(segments.length, 2);
    assert.equal(segments[0]?.startPct, (22 * 60) / (24 * 60) * 100);
    assert.equal(segments[1]?.startPct, 0);
    assert.equal(segments[1]?.widthPct, (2 * 60) / (24 * 60) * 100);
  });
});

describe("durationMinutes", () => {
  it("measures a daytime window", () => {
    assert.equal(durationMinutes("06:00:00", "18:00:00"), 12 * 60);
  });

  it("measures a window that wraps midnight", () => {
    assert.equal(durationMinutes("22:00:00", "02:00:00"), 4 * 60);
  });
});

describe("shiftIsoDate", () => {
  it("moves a civil date by whole days", () => {
    assert.equal(shiftIsoDate("2026-03-24", 1), "2026-03-25");
    assert.equal(shiftIsoDate("2026-03-01", -1), "2026-02-28");
  });
});
