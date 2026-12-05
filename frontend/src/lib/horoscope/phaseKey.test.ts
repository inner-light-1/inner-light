// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { phaseKeyFromElongation } from "@/lib/horoscope/phaseKey";

describe("phaseKeyFromElongation boundaries", () => {
  const cases: Array<{ e: number; key: string }> = [
    { e: 0, key: "new_moon" },
    { e: 9.999, key: "new_moon" },
    { e: 10, key: "waxing_crescent" },
    { e: 79.999, key: "waxing_crescent" },
    { e: 80, key: "first_quarter" },
    { e: 99.999, key: "first_quarter" },
    { e: 100, key: "waxing_gibbous" },
    { e: 169.999, key: "waxing_gibbous" },
    { e: 170, key: "full_moon" },
    { e: 189.999, key: "full_moon" },
    { e: 190, key: "waning_gibbous" },
    { e: 259.999, key: "waning_gibbous" },
    { e: 260, key: "last_quarter" },
    { e: 279.999, key: "last_quarter" },
    { e: 280, key: "waning_crescent" },
    { e: 349.999, key: "waning_crescent" },
    { e: 350, key: "new_moon" },
    { e: 359.999, key: "new_moon" },
    { e: 360, key: "new_moon" },
    { e: -5, key: "new_moon" },
  ];

  for (const row of cases) {
    it(`maps e=${row.e} to ${row.key}`, () => {
      assert.equal(phaseKeyFromElongation(row.e), row.key);
    });
  }
});
