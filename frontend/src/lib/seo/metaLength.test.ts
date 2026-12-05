// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { clampMetaDescription, clampMetaTitle, metaTitleLengthOnPage } from "@/lib/seo/metaLength";

describe("metaLength", () => {
  it("clamps descriptions over 160 characters", () => {
    const long = `${"word ".repeat(50)}`.trim();
    const out = clampMetaDescription(long);
    assert.ok(out.length <= 160);
    assert.match(out, /…$/);
  });

  it("clamps string titles for the root layout template suffix", () => {
    const long = `${"Sign ".repeat(20)}horoscope today`.trim();
    const out = clampMetaTitle(long);
    assert.equal(typeof out, "string");
    assert.ok(metaTitleLengthOnPage(out) <= 60);
  });
});