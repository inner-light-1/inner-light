// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { lifePathFromIsoDate, lifePathNumber, reduceNumber } from "@/features/numerology/lib/lifePathNumber";

import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("reduceNumber / lifePathNumber", () => {
  it("keeps master numbers 11, 22, 33", () => {
    assert.equal(reduceNumber(11), 11);
    assert.equal(reduceNumber(22), 22);
    assert.equal(reduceNumber(33), 33);
    assert.equal(reduceNumber(29), 11);
  });

  it("reduces ordinary totals to a single digit", () => {
    assert.equal(reduceNumber(10), 1);
    assert.equal(reduceNumber(19), 1);
    assert.equal(reduceNumber(28), 1);
  });

  it("computes a known Life Path from month+day+year parts", () => {
    // 1990-01-01 → month 1, day 1, year 1+9+9+0=19→1+9=10→1 → 1+1+1=3
    assert.equal(lifePathNumber(1, 1, 1990), 3);
    assert.equal(lifePathFromIsoDate("1990-01-01"), 3);
  });

  it("rejects invalid ISO dates", () => {
    assert.equal(lifePathFromIsoDate("1990-13-01"), null);
    assert.equal(lifePathFromIsoDate("not-a-date"), null);
  });
});
