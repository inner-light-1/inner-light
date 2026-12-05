// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mercuryScorpioBannerForDate } from "@/features/horoscope/mercuryBannerCopy";

describe("mercuryScorpioBannerForDate", () => {
  it("shows the upcoming message before the station", () => {
    const phase = mercuryScorpioBannerForDate("2026-10-07");
    assert.ok(phase);
    assert.match(phase!.message, /turns retrograde in Scorpio on 24 October 2026/);
  });

  it("shows retrograde copy while Mercury is retrograde", () => {
    const phase = mercuryScorpioBannerForDate("2026-11-01");
    assert.ok(phase);
    assert.match(phase!.message, /is retrograde in Scorpio until 13 November 2026/);
  });

  it("shows the shadow copy after station direct", () => {
    const phase = mercuryScorpioBannerForDate("2026-11-20");
    assert.ok(phase);
    assert.match(phase!.message, /turned direct on 13 November/);
  });

  it("hides outside the window", () => {
    assert.equal(mercuryScorpioBannerForDate("2026-10-01"), null);
    assert.equal(mercuryScorpioBannerForDate("2026-12-01"), null);
  });
});
