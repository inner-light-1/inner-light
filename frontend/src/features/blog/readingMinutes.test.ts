// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readingMinutesFromBody } from "./readingMinutes";

describe("readingMinutesFromBody", () => {
  it("uses ~200 wpm with a 1-minute floor", () => {
    assert.equal(readingMinutesFromBody(""), 1);
    assert.equal(readingMinutesFromBody("one two three"), 1);
    const words = Array.from({ length: 400 }, (_, i) => `w${i}`).join(" ");
    assert.equal(readingMinutesFromBody(words), 2);
  });
});
