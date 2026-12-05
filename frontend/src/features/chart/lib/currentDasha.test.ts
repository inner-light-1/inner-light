// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { DashaPeriod, DashaTimeline } from "@/shared/api/types";

import { findCurrentDasha } from "./currentDasha";

function period(
  lord: string,
  start: string,
  end: string,
  extra?: Partial<DashaPeriod>,
): DashaPeriod {
  return { lord, start, end, duration_years: 1, ...extra };
}

describe("findCurrentDasha", () => {
  it("resolves mahadasha, antardasha, and pratyantardasha", () => {
    const timeline: DashaTimeline = {
      system: "vimshottari",
      backend: "test",
      periods: [
        period("Jupiter", "2021-06-28T00:00:00Z", "2037-06-28T00:00:00Z", {
          antardasha: [
            period("Saturn", "2024-01-28T00:00:00Z", "2026-08-10T00:00:00Z", {
              pratyantardasha: [
                period("Mercury", "2025-02-18T00:00:00Z", "2025-06-29T00:00:00Z"),
              ],
            }),
          ],
        }),
      ],
    };

    const current = findCurrentDasha(timeline, new Date("2025-03-23T12:00:00Z"));
    assert.equal(current?.mahadasha.lord, "Jupiter");
    assert.equal(current?.antardasha?.lord, "Saturn");
    assert.equal(current?.pratyantardasha?.lord, "Mercury");
  });
});
