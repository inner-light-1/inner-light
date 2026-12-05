// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { TROPICAL_SIGN_SLUGS } from "./signSlugs";
import { dateForPeriod, shiftUtcDate, utcWeekDates } from "../horoscope/dates";
import { houseFromSunSign, isRetrogradeMotion, longitudeDelta } from "../horoscope/placements";
import { collectSignals, strongestHouseByCategory } from "../horoscope/rules";
import { buildDailyReading, buildPeriodReading } from "../horoscope/reading";
import { interpretationTemplateCount } from "../horoscope/prose";
import type { PlanetaryPositions } from "@/shared/api/types";

function lon(tropical: number) {
  return { tropical, sidereal: tropical };
}

function sky(values: Partial<Record<string, number>>): PlanetaryPositions {
  const n = (key: string, fallback: number) => lon(values[key] ?? fallback);
  return {
    sun: n("sun", 10),
    moon: n("moon", 40),
    mercury: n("mercury", 20),
    venus: n("venus", 200),
    mars: n("mars", 80),
    jupiter: n("jupiter", 120),
    saturn: n("saturn", 280),
    rahu: n("rahu", 0),
    ketu: n("ketu", 180),
    lahiri_ayanamsha: 24,
  };
}

const MECHANIC = /house from|Venus is in|Moon in |colours the|the \d+(st|nd|rd|th) house/i;

describe("houseFromSunSign", () => {
  it("counts the Sun sign as house 1", () => {
    assert.equal(houseFromSunSign("mesha", "mesha"), 1);
    assert.equal(houseFromSunSign("simha", "simha"), 1);
  });

  it("walks the tropical signs forward", () => {
    assert.equal(houseFromSunSign("vrishabha", "mesha"), 2);
    assert.equal(houseFromSunSign("tula", "mesha"), 7);
    assert.equal(houseFromSunSign("meena", "mesha"), 12);
  });
});

describe("longitudeDelta / retrograde", () => {
  it("detects backward tropical motion across 0°", () => {
    assert.ok(longitudeDelta(1, 10) > 0);
    assert.ok(isRetrogradeMotion(0.5, 359.5));
    assert.equal(isRetrogradeMotion(10, 22), false);
  });
});

describe("dates", () => {
  it("shifts ISO dates in UTC", () => {
    assert.equal(shiftUtcDate("2026-09-19", -1), "2026-09-18");
    assert.equal(dateForPeriod("tomorrow", "2026-09-19"), "2026-09-20");
  });

  it("returns a seven-day Monday–Sunday week", () => {
    const week = utcWeekDates("2026-09-19");
    assert.equal(week.length, 7);
    assert.equal(week[0], "2026-09-14");
    assert.equal(week[6], "2026-09-20");
  });
});

describe("horoscope copy", () => {
  it("is deterministic for the same sign and date", () => {
    const positions = sky({ moon: 40, venus: 200 });
    const a = buildDailyReading("aries", "2026-09-19", "today", "19 September 2026", positions);
    const b = buildDailyReading("aries", "2026-09-19", "today", "19 September 2026", positions);
    assert.equal(a.love, b.love);
    assert.equal(a.general, b.general);
  });

  it("does not expose house mechanics", () => {
    const positions = sky({});
    const reading = buildDailyReading("taurus", "2026-09-19", "today", "19 September 2026", positions);
    for (const text of [reading.general, reading.love, reading.career, reading.money, reading.health]) {
      assert.equal(MECHANIC.test(text), false, text);
    }
  });

  it("differs across signs on the same sky", () => {
    const positions = sky({ venus: 200, moon: 40 });
    const aries = buildDailyReading("aries", "2026-09-19", "today", "19 September 2026", positions);
    const taurus = buildDailyReading("taurus", "2026-09-19", "today", "19 September 2026", positions);
    assert.notEqual(`${aries.love}|${aries.career}|${aries.health}`, `${taurus.love}|${taurus.career}|${taurus.health}`);
  });

  it("weekly reading is not a copy of today", () => {
    const today = sky({ moon: 10, venus: 40 });
    const later = sky({ moon: 100, venus: 42 });
    const daily = buildDailyReading("leo", "2026-09-19", "today", "19 September 2026", today);
    const weekly = buildPeriodReading("leo", "2026-09-19", "this week", "14–20 Sep", [today, later]);
    assert.equal(weekly.frame, "this week");
    assert.notEqual(weekly.general, daily.general);
  });

  it("emits a house-based signal in each category", () => {
    const best = strongestHouseByCategory(collectSignals(sky({}), "mesha"));
    assert.ok(best.general);
    assert.ok(best.love);
    assert.ok(best.career);
    assert.ok(best.money);
    assert.ok(best.health);
    assert.ok((best.love?.house ?? 0) >= 1);
  });

  it("fills human interpretation, not mechanic copy", () => {
    const reading = buildDailyReading("gemini", "2026-09-19", "today", "19 September 2026", sky({}));
    assert.ok(reading.love.length > 40);
    assert.equal(MECHANIC.test(reading.love), false, reading.love);
    assert.match(reading.love, /[a-z]/i);
  });

  it("keeps a reusable interpretation vocabulary", () => {
    assert.ok(interpretationTemplateCount() >= 150);
  });

  it("gives each sign a distinct reading when houses differ", () => {
    const date = "2026-09-19";
    const positions = sky({ moon: 40, venus: 200, mars: 80, sun: 10, mercury: 20, jupiter: 120, saturn: 280 });
    const readings = TROPICAL_SIGN_SLUGS.map((slug) =>
      buildDailyReading(slug, date, "today", "19 September 2026", positions),
    );

    const fingerprints = readings.map(
      (reading) => `${reading.general}|${reading.love}|${reading.career}|${reading.money}|${reading.health}`,
    );
    assert.equal(new Set(fingerprints).size, 12, fingerprints.join("\n---\n"));

    for (const field of ["general", "love", "career", "money", "health"] as const) {
      const values = readings.map((reading) => reading[field]);
      assert.equal(new Set(values).size, 12, `${field} collided:\n${values.join("\n")}`);
    }

    const aries = readings[0];
    const taurus = readings[1];
    assert.notEqual(aries.signals.love?.house, taurus.signals.love?.house);
    assert.notEqual(aries.love, taurus.love);
  });
});
