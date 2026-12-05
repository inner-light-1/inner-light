// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { degreeWithinSign, formatDegreeInSign } from "./formatDegree";

describe("degreeWithinSign", () => {
  it("uses the API degree field when it is already 0–30", () => {
    assert.equal(degreeWithinSign(176.757, 26.757), 26.757);
  });

  it("computes longitude mod 30 when degree is missing or an absolute longitude", () => {
    assert.equal(degreeWithinSign(180), 0);
    assert.equal(degreeWithinSign(210, 210), 0);
    assert.equal(degreeWithinSign(203.49, 23.49), 23.49);
    assert.ok(Math.abs(degreeWithinSign(176.757) - 26.757) < 1e-10);
  });
});

describe("formatDegreeInSign", () => {
  it("formats degree-within-sign as D° MM′", () => {
    assert.equal(formatDegreeInSign(23 + 21 / 60), "23° 21′");
    assert.equal(formatDegreeInSign(26.757), "26° 45′");
    assert.equal(formatDegreeInSign(0), "0° 00′");
  });
});
