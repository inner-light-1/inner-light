// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { hasCompatibilityCopy, COMPATIBILITY_COPY } from "@/features/daily/copy";
import { compatibilityPairs } from "@/features/daily/pairs";
import { allPairReadings, hasPairReading } from "@/features/daily/pairsData";

describe("compatibility pair readings", () => {
  it("loads 78 pair readings with all six prose fields", () => {
    const pairs = compatibilityPairs();
    const readings = allPairReadings();
    assert.equal(pairs.length, 78);
    assert.equal(Object.keys(readings).length, 78);
    for (const pair of pairs) {
      assert.equal(hasPairReading(pair.param), true, `missing reading for ${pair.param}`);
      assert.equal(hasCompatibilityCopy(pair.param), true);
      const entry = readings[pair.param];
      assert.ok(entry.headline.trim());
      assert.ok(entry.summary.trim());
      assert.ok(entry.feels.trim());
      assert.ok(entry.works.trim());
      assert.ok(entry.strains.trim());
      assert.ok(entry.helps.trim());
      assert.ok(COMPATIBILITY_COPY[pair.param].length > 80);
    }
  });

  it("includes every pair with a reading in the sitemap filter", () => {
    const sitemapPairPaths = compatibilityPairs()
      .filter((pair) => hasCompatibilityCopy(pair.param))
      .map((pair) => `/astrology/compatibility/${pair.param}`);
    assert.equal(sitemapPairPaths.length, 78);
  });
});
