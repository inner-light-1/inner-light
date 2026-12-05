// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  currentPeriod,
  inCivilWindow,
  localCivilDate,
  nowOnRibbonPercent,
} from "./currentPeriod";

describe("inCivilWindow", () => {
  it("includes the start and excludes the end of a daytime window", () => {
    assert.equal(inCivilWindow(6 * 60, "06:00", "07:30"), true);
    assert.equal(inCivilWindow(7 * 60 + 29, "06:00", "07:30"), true);
    assert.equal(inCivilWindow(7 * 60 + 30, "06:00", "07:30"), false);
    assert.equal(inCivilWindow(5 * 60, "06:00", "07:30"), false);
  });

  it("handles a night window that wraps midnight", () => {
    assert.equal(inCivilWindow(23 * 60 + 30, "22:00", "05:00"), true);
    assert.equal(inCivilWindow(2 * 60, "22:00", "05:00"), true);
    assert.equal(inCivilWindow(5 * 60, "22:00", "05:00"), false);
    assert.equal(inCivilWindow(12 * 60, "22:00", "05:00"), false);
  });
});

describe("currentPeriod", () => {
  const periods = [
    { name: "Amrit", start: "06:00", end: "08:00", session: "day" as const },
    { name: "Shubh", start: "08:00", end: "10:00", session: "day" as const },
    { name: "Rog", start: "22:00", end: "06:00", session: "night" as const },
  ];

  it("picks the daytime watch that covers local minutes", () => {
    const at = new Date(2026, 8, 19, 8, 30, 0);
    const hit = currentPeriod(periods, at);
    assert.equal(hit?.name, "Shubh");
  });

  it("picks the wrapping night watch after midnight", () => {
    const at = new Date(2026, 8, 19, 1, 15, 0);
    const hit = currentPeriod(periods, at);
    assert.equal(hit?.name, "Rog");
  });
});

describe("nowOnRibbonPercent", () => {
  it("places now inside the current segment of the sequence", () => {
    const periods = [
      { name: "Amrit", start: "00:00", end: "12:00", session: "day" as const },
      { name: "Kaal", start: "12:00", end: "00:00", session: "night" as const },
    ];
    const at = new Date(2026, 8, 19, 6, 0, 0);
    const pct = nowOnRibbonPercent(periods, at);
    assert.ok(pct != null);
    assert.ok(Math.abs((pct as number) - 25) < 0.5);
  });
});

describe("localCivilDate", () => {
  it("formats a local YYYY-MM-DD", () => {
    const at = new Date(2026, 0, 5, 23, 15, 0);
    assert.equal(localCivilDate(at), "2026-01-05");
  });
});
