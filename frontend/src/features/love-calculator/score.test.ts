// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { calculateLove, formatShareText } from "./score";

describe("calculateLove", () => {
  it("is deterministic and order-independent", () => {
    const ab = calculateLove("Ada Lovelace", "Alan Turing");
    const ba = calculateLove("Alan Turing", "Ada Lovelace");
    const again = calculateLove("Ada Lovelace", "Alan Turing");
    assert.ok(ab);
    assert.equal(ab.percent, ba?.percent);
    assert.equal(ab.percent, again?.percent);
    assert.equal(ab.spark, ba?.spark);
    assert.ok(ab.percent >= 0 && ab.percent <= 100);
  });

  it("rejects empty names", () => {
    assert.equal(calculateLove("", "Ada"), null);
    assert.equal(calculateLove("Ada", "   "), null);
  });

  it("changes when a name changes", () => {
    const a = calculateLove("Ada", "Alan");
    const b = calculateLove("Ada", "Grace");
    assert.ok(a && b);
    assert.notEqual(`${a.percent}:${a.spark}:${a.ease}:${a.luck}`, `${b.percent}:${b.spark}:${b.ease}:${b.luck}`);
  });

  it("formats a share line", () => {
    const result = calculateLove("Ada", "Alan");
    assert.ok(result);
    const text = formatShareText(result, "https://example.test/love-calculator");
    assert.match(text, /Ada \+ Alan scored \d+%/);
    assert.match(text, /entertainment only/i);
  });
});
