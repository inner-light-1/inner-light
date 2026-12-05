// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { TYPE_SCALE_PX, clampedTokenPx, fluidToken } from "./typeScale";

describe("type scale floors", () => {
  it("keeps body and labels readable on a 375px phone", () => {
    assert.equal(clampedTokenPx(TYPE_SCALE_PX.bodyMd, 375), 15);
    assert.equal(clampedTokenPx(TYPE_SCALE_PX.bodySm, 375), 14);
    assert.equal(clampedTokenPx(TYPE_SCALE_PX.labelSm, 375), 12);
  });

  it("does not drop below the same floors at 390px", () => {
    for (const viewport of [375, 390, 430]) {
      assert.ok(clampedTokenPx(TYPE_SCALE_PX.bodyMd, viewport) >= 15);
      assert.ok(clampedTokenPx(TYPE_SCALE_PX.bodySm, viewport) >= 14);
      assert.ok(clampedTokenPx(TYPE_SCALE_PX.labelSm, viewport) >= 12);
    }
  });

  it("emits clamp() whose minimum is the floor in rem", () => {
    assert.equal(fluidToken(TYPE_SCALE_PX.bodyMd).startsWith("clamp(0.9375rem,"), true);
    assert.equal(fluidToken(TYPE_SCALE_PX.bodySm).startsWith("clamp(0.875rem,"), true);
    assert.equal(fluidToken(TYPE_SCALE_PX.labelSm).startsWith("clamp(0.75rem,"), true);
  });
});
