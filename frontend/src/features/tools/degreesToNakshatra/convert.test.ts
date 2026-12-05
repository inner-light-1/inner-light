// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  convertLongitudeToNakshatra,
  dmsToDecimal,
  signPlusDmsToLongitude,
} from "@/features/tools/degreesToNakshatra/convert";

describe("degreesToNakshatra convert", () => {
  it("maps Aquarius 11°59′15″ to Shatabhisha pada 2", () => {
    const longitude = signPlusDmsToLongitude("kumbha", 11, 59, 15);
    const result = convertLongitudeToNakshatra(longitude);
    assert.equal(result.nakshatraKey, "shatabhisha");
    assert.equal(result.pada, 2);
    assert.ok(Math.abs(result.longitude - 311.9875) < 1e-6);
  });

  it("maps Cancer 23°53′ to Ashlesha pada 3", () => {
    const longitude = signPlusDmsToLongitude("karka", 23, 53, 0);
    const result = convertLongitudeToNakshatra(longitude);
    assert.equal(result.nakshatraKey, "ashlesha");
    assert.equal(result.pada, 3);
  });

  it("builds absolute DMS from components", () => {
    assert.ok(Math.abs(dmsToDecimal(14, 53, 11) - (14 + 53 / 60 + 11 / 3600)) < 1e-9);
  });
});
