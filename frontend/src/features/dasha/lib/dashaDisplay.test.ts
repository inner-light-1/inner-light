// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { birthBalance, calendarDiff, elapsedPercent, formatYmd, periodStatus } from "./dashaDisplay";

describe("periodStatus", () => {
  const period = {
    lord: "Jupiter",
    start: "2021-06-28T00:00:00Z",
    end: "2037-06-28T00:00:00Z",
    duration_years: 16,
  };

  it("marks passed, current, and upcoming", () => {
    assert.equal(periodStatus(period, new Date("2020-01-01T00:00:00Z")), "upcoming");
    assert.equal(periodStatus(period, new Date("2025-03-23T00:00:00Z")), "current");
    assert.equal(periodStatus(period, new Date("2040-01-01T00:00:00Z")), "passed");
  });
});

describe("calendarDiff / formatYmd", () => {
  it("formats a year-month-day span", () => {
    const span = calendarDiff(new Date("1994-10-14T00:00:00Z"), new Date("1996-06-28T00:00:00Z"));
    assert.equal(formatYmd(span), "1y 8m 14d");
  });
});

describe("elapsedPercent", () => {
  it("clamps progress through a period", () => {
    const period = {
      lord: "Saturn",
      start: "2024-01-01T00:00:00Z",
      end: "2026-01-01T00:00:00Z",
      duration_years: 2,
    };
    assert.equal(elapsedPercent(period, new Date("2023-01-01T00:00:00Z")), 0);
    assert.ok(Math.abs(elapsedPercent(period, new Date("2025-01-01T00:00:00Z")) - 50) < 0.2);
    assert.equal(elapsedPercent(period, new Date("2027-01-01T00:00:00Z")), 100);
  });
});

describe("birthBalance", () => {
  it("splits the first mahadasha at birth", () => {
    const first = {
      lord: "Moon",
      start: "1986-06-28T00:00:00Z",
      end: "1996-06-28T00:00:00Z",
      duration_years: 10,
    };
    const balance = birthBalance(first, new Date("1994-10-14T00:00:00Z"));
    assert.ok(balance);
    assert.equal(formatYmd(balance.remaining), "1y 8m 14d");
  });
});
