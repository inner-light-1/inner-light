// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { allSitemapPaths } from "./sitePaths";

describe("allSitemapPaths", () => {
  it("lists each sitemap path once, including recovery-core daily horoscopes", () => {
    const paths = allSitemapPaths();
    assert.equal(paths.length, new Set(paths).size);
    for (const sign of ["aries", "virgo", "sagittarius", "pisces"] as const) {
      const daily = `/astrology/horoscope/${sign}`;
      assert.equal(paths.filter((path) => path === daily).length, 1, daily);
    }
    assert.ok(paths.includes("/astrology/horoscope"));
    assert.ok(paths.includes("/"));
  });
});
