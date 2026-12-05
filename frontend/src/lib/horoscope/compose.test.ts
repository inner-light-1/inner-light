// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { composeReading, skyFixture } from "@/lib/horoscope/compose";
import { houseFromSignAndMoon } from "@/lib/horoscope/houseMath";
import { findMoonSignChangeOnUtcDate } from "@/lib/horoscope/moonIngress";
import {
  HOROSCOPE_SIGN_SLUGS,
  type HoroscopeSignSlug,
} from "@/lib/horoscope/types";

describe("houseFromSignAndMoon", () => {
  it("counts the reading sign as house 1", () => {
    assert.equal(houseFromSignAndMoon("aries", "aries"), 1);
    assert.equal(houseFromSignAndMoon("leo", "leo"), 1);
  });

  it("matches known whole-sign Moon houses", () => {
    assert.equal(houseFromSignAndMoon("aries", "scorpio"), 8);
    assert.equal(houseFromSignAndMoon("taurus", "scorpio"), 7);
    assert.equal(houseFromSignAndMoon("gemini", "scorpio"), 6);
    assert.equal(houseFromSignAndMoon("scorpio", "scorpio"), 1);
    assert.equal(houseFromSignAndMoon("pisces", "aries"), 2);
  });
});

describe("composeReading", () => {
  it("returns bank reading text for all 144 sign-house combinations", () => {
    for (const sign of HOROSCOPE_SIGN_SLUGS) {
      for (const moon of HOROSCOPE_SIGN_SLUGS) {
        const reading = composeReading(sign, "2026-10-07", skyFixture({ moonSign: moon }));
        assert.ok(reading.paragraph.trim().length > 0, `${sign}/${moon} paragraph`);
        assert.ok(reading.paragraph2.trim().length > 0, `${sign}/${moon} paragraph2`);
        assert.ok(reading.headline.trim().length > 0, `${sign}/${moon} headline`);
        assert.ok(reading.introFromP1.length > 0, `${sign}/${moon} intro`);
        assert.ok(reading.rulingPlanetLine.includes("Traditional ruler"), `${sign} ruler`);
        assert.ok(reading.phaseLine.length > 0, `${sign}/${moon} phase`);
        assert.ok(reading.moonAspectLine.includes("Moon"), `${sign}/${moon} aspect`);
        assert.ok(reading.love.length > 0 && reading.doToday.length > 0, `${sign}/${moon} areas`);
        assert.equal(reading.house, houseFromSignAndMoon(sign, moon));
      }
    }
  });

  it("is deterministic for the same inputs", () => {
    const a = composeReading("aries", "2026-10-07", skyFixture());
    const b = composeReading("aries", "2026-10-07", skyFixture());
    assert.deepEqual(a, b);
  });

  it("adds moon-change lines only when flagged", () => {
    const plain = composeReading("aries", "2026-10-07", skyFixture());
    assert.equal(plain.moonChangeLine, null);

    const both = composeReading(
      "aries",
      "2026-10-07",
      skyFixture({
        mercuryRetrograde: true,
        venusRetrograde: true,
        moonSignChange: { intoSign: "sagittarius", atUtc: "2026-10-07T14:30:00.000Z" },
      }),
    );
    assert.match(both.moonChangeLine ?? "", /Moon moves into Sagittarius at 14:30 UTC/);
  });

  it("gives different house sentences across consecutive Moon signs", () => {
    const dayA = "2026-10-07";
    const dayB = "2026-10-08";
    let changed = 0;
    for (const sign of HOROSCOPE_SIGN_SLUGS) {
      const a = composeReading(sign, dayA, skyFixture({ moonSign: "libra" }));
      const b = composeReading(sign, dayB, skyFixture({ moonSign: "scorpio" }));
      if (a.paragraph !== b.paragraph) changed += 1;
    }
    assert.ok(changed >= 10, `expected most signs to change paragraph, got ${changed}`);
  });

  it("lists next-day houses from the horizon", () => {
    const reading = composeReading(
      "aries",
      "2026-11-03",
      skyFixture({ moonSign: "virgo" }),
      [
        { date: "2026-11-04", moonSign: "virgo", moonSignChange: null },
        { date: "2026-11-05", moonSign: "libra", moonSignChange: null },
        { date: "2026-11-06", moonSign: "libra", moonSignChange: null },
      ],
    );
    assert.equal(reading.nextDays.length, 3);
    assert.equal(reading.nextDays[0].house, houseFromSignAndMoon("aries", "virgo"));
    assert.equal(reading.nextDays[1].house, houseFromSignAndMoon("aries", "libra"));
    assert.match(reading.nextDayLines[1], /2026-11-05/);
  });
});

describe("findMoonSignChangeOnUtcDate", () => {
  it("is exported for sky loaders", async () => {
    assert.equal(typeof findMoonSignChangeOnUtcDate, "function");
  });
});

describe("sample house map", () => {
  it("keeps known aries houses", () => {
    const samples: Array<{ moon: HoroscopeSignSlug; house: number }> = [
      { moon: "aries", house: 1 },
      { moon: "cancer", house: 4 },
      { moon: "libra", house: 7 },
      { moon: "capricorn", house: 10 },
    ];
    for (const sample of samples) {
      const reading = composeReading(
        "aries",
        "2026-01-15",
        skyFixture({ moonSign: sample.moon }),
      );
      assert.equal(reading.house, sample.house);
    }
  });
});
