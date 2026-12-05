// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mercuryScorpioBannerForDate } from "@/features/horoscope/mercuryBannerCopy";
import { composeReading } from "@/lib/horoscope/compose";
import { HOROSCOPE_SIGN_SLUGS } from "@/lib/horoscope/types";
import { composeSkyFromNoonCache } from "@/lib/horoscope/noonSkyCache";
import {
  hasStationHistory,
  isPlanetRetrogradeOnUtcDate,
} from "@/features/sky/lib/skyStationsCatalog";

/** Dates present in noon-sky-cache.json spanning Mercury/Venus Scorpio RX. */
const PANEL_DATES = [
  "2026-10-10",
  "2026-10-24",
  "2026-10-31",
  "2026-11-12",
  "2026-11-13",
  "2026-11-14",
] as const;

/** Banner window dates (includes post-shadow after noon-cache range). */
const BANNER_DATES = [...PANEL_DATES, "2026-11-20"] as const;

describe("retrograde single source", () => {
  for (const date of PANEL_DATES) {
    it(`Sky today matches stations catalog on ${date}`, () => {
      const sky = composeSkyFromNoonCache(date);
      assert.ok(sky, `noon sky cache missing ${date}`);
      assert.equal(
        sky.mercuryRetrograde,
        isPlanetRetrogradeOnUtcDate("mercury", date),
        `Mercury panel vs stations on ${date}`,
      );
      assert.equal(
        sky.venusRetrograde,
        isPlanetRetrogradeOnUtcDate("venus", date),
        `Venus panel vs stations on ${date}`,
      );
    });

    it(`all 12 sign readings match stations retrograde flags on ${date}`, () => {
      const sky = composeSkyFromNoonCache(date);
      assert.ok(sky);
      for (const sign of HOROSCOPE_SIGN_SLUGS) {
        const reading = composeReading(sign, date, sky);
        assert.equal(
          reading.mercuryRetrograde,
          isPlanetRetrogradeOnUtcDate("mercury", date),
          `${sign} Mercury on ${date}`,
        );
        assert.equal(
          reading.venusRetrograde,
          isPlanetRetrogradeOnUtcDate("venus", date),
          `${sign} Venus on ${date}`,
        );
      }
    });
  }

  for (const date of BANNER_DATES) {
    it(`Mercury banner does not disagree with stations on ${date}`, () => {
      const phase = mercuryScorpioBannerForDate(date);
      const mercuryRx = isPlanetRetrogradeOnUtcDate("mercury", date);
      if (!phase) return;
      if (/is retrograde/i.test(phase.message)) {
        assert.equal(mercuryRx, true, `banner claims RX but stations say direct on ${date}`);
      }
      if (/turns retrograde/i.test(phase.message)) {
        assert.equal(mercuryRx, false, `banner pre-shadow but stations say RX on ${date}`);
      }
      if (/turned direct/i.test(phase.message)) {
        assert.equal(mercuryRx, false, `banner post-direct but stations say RX on ${date}`);
      }
    });
  }

  it("retrogrades-today source lists Mercury and Venus RX on 2026-10-31", () => {
    assert.equal(hasStationHistory("Mercury"), true);
    assert.equal(hasStationHistory("Venus"), true);
    assert.equal(isPlanetRetrogradeOnUtcDate("mercury", "2026-10-31"), true);
    assert.equal(isPlanetRetrogradeOnUtcDate("venus", "2026-10-31"), true);
    assert.equal(isPlanetRetrogradeOnUtcDate("mercury", "2026-11-14"), false);
    assert.equal(isPlanetRetrogradeOnUtcDate("venus", "2026-11-14"), false);
  });
});
