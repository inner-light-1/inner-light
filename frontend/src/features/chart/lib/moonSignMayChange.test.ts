// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { moonSignMayChangeThatDay } from "./moonSignMayChange";

describe("moonSignMayChangeThatDay", () => {
  it("flags late-sign Moon degrees for an unknown-time civil day", () => {
    assert.equal(moonSignMayChangeThatDay(null), false);
    assert.equal(moonSignMayChangeThatDay(5), false);
    assert.equal(moonSignMayChangeThatDay(16), true);
    assert.equal(moonSignMayChangeThatDay(29.5), true);
  });
});
