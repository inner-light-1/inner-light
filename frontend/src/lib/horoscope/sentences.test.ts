// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { firstSentences, splitSentences } from "@/lib/horoscope/sentences";

describe("splitSentences", () => {
  it("does not split on decimal degrees", () => {
    const text =
      "Moon at 14.2° Virgo sits in house 6. The list shrinks when you close one task.";
    const parts = splitSentences(text);
    assert.equal(parts.length, 2);
    assert.match(parts[0]!, /14\.2°/);
  });

  it("returns the first two sentences for meta/intro", () => {
    const p1 =
      "The Moon is in your own sign today, so feelings arrive fast. You are more confident. Extra.";
    assert.equal(
      firstSentences(p1, 2),
      "The Moon is in your own sign today, so feelings arrive fast. You are more confident.",
    );
  });
});
