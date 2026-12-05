// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parse24Hour, parseHour12, parseMinute, to24Hour } from "./time12";

describe("to24Hour", () => {
  it("maps 12:00 AM to 00:00:00", () => {
    assert.equal(to24Hour({ hour: 12, minute: 0, second: 0, period: "AM" }), "00:00:00");
  });

  it("maps 12:00 PM to 12:00:00", () => {
    assert.equal(to24Hour({ hour: 12, minute: 0, second: 0, period: "PM" }), "12:00:00");
  });

  it("maps 11:59 PM to 23:59:00", () => {
    assert.equal(to24Hour({ hour: 11, minute: 59, second: 0, period: "PM" }), "23:59:00");
  });

  it("maps 12:30 AM to 00:30:00", () => {
    assert.equal(to24Hour({ hour: 12, minute: 30, second: 0, period: "AM" }), "00:30:00");
  });

  it("maps 1:00 AM to 01:00:00", () => {
    assert.equal(to24Hour({ hour: 1, minute: 0, second: 0, period: "AM" }), "01:00:00");
  });

  it("maps 1:00 PM to 13:00:00", () => {
    assert.equal(to24Hour({ hour: 1, minute: 0, second: 0, period: "PM" }), "13:00:00");
  });
});

describe("parse24Hour", () => {
  it("round-trips midnight and noon", () => {
    assert.deepEqual(parse24Hour("00:00:00"), { hour: 12, minute: 0, second: 0, period: "AM" });
    assert.deepEqual(parse24Hour("12:00:00"), { hour: 12, minute: 0, second: 0, period: "PM" });
    assert.deepEqual(parse24Hour("23:59"), { hour: 11, minute: 59, second: 0, period: "PM" });
  });

  it("round-trips through to24Hour for AM/PM boundaries", () => {
    const cases = ["00:00:00", "12:00:00", "23:59:00", "00:30:00", "01:00:00", "13:00:00"];
    for (const value of cases) {
      const parsed = parse24Hour(value);
      assert.ok(parsed, value);
      assert.equal(to24Hour(parsed), value.length === 5 ? `${value}:00` : value);
    }
  });
});

describe("parseHour12 / parseMinute", () => {
  it("accepts 1–12 and 0–59", () => {
    assert.equal(parseHour12("1"), 1);
    assert.equal(parseHour12("12"), 12);
    assert.equal(parseHour12("01"), 1);
    assert.equal(parseMinute("0"), 0);
    assert.equal(parseMinute("00"), 0);
    assert.equal(parseMinute("5"), 5);
    assert.equal(parseMinute("59"), 59);
  });

  it("rejects out-of-range and empty values", () => {
    assert.equal(parseHour12(""), null);
    assert.equal(parseHour12("0"), null);
    assert.equal(parseHour12("13"), null);
    assert.equal(parseMinute(""), null);
    assert.equal(parseMinute("60"), null);
  });

  it("commits typed 12-hour parts to 24-hour API time", () => {
    const hour = parseHour12("12");
    const minute = parseMinute("00");
    assert.ok(hour != null && minute != null);
    assert.equal(to24Hour({ hour, minute, second: 0, period: "AM" }), "00:00:00");
    assert.equal(to24Hour({ hour, minute, second: 0, period: "PM" }), "12:00:00");
  });
});
