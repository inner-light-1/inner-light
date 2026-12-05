// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  skyTiedHoroscopeDescription,
  skyTiedHoroscopeTitle,
} from "@/lib/horoscope/metadata";

describe("skyTiedHoroscope metadata", () => {
  it("builds a title with sign, day label, and headline", () => {
    const title = skyTiedHoroscopeTitle("aries", "2026-10-07", "A day for honest talks");
    assert.equal(
      title,
      "Aries Horoscope Today, 7 October 2026: A day for honest talks",
    );
  });

  it("keeps the description under 160 characters", () => {
    const paragraph =
      "Deeper feelings and shared matters come up, such as money you owe or share, or something you have kept private. Aries likes things plain, so be honest but gentle.";
    const description = skyTiedHoroscopeDescription(paragraph);
    assert.ok(description.length <= 160);
    assert.match(description, /Updated daily from the real position of the Moon/);
  });
});
