// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { TROPICAL_SIGN_SLUGS } from "@/features/daily/signSlugs";
import { parseUtcDateParam } from "@/features/horoscope/dates";
import { buildDailyReading } from "@/features/horoscope/reading";
import { buildSocialFeed } from "@/features/horoscope/socialFeed";
import { horoscopeReadingPaths } from "@/features/horoscope/revalidatePaths";
import { SHORT_COPY, shortCopyLineCount } from "@/features/horoscope/shortProse";
import { TRANSIT_BODIES } from "@/features/horoscope/placements";
import { formatSkyDate } from "@/features/sky/lib/today";
import type { PlanetaryPositions } from "@/shared/api/types";

function lon(tropical: number) {
  return { tropical, sidereal: tropical };
}

function sky(values: Partial<Record<string, number>> = {}): PlanetaryPositions {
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

const CATEGORIES = ["general", "love", "career", "money", "health"] as const;

describe("SHORT_COPY", () => {
  it("covers every category x transit planet with 5 variants", () => {
    for (const category of CATEGORIES) {
      const planets = SHORT_COPY[category];
      assert.ok(planets, `${category} bank is missing`);
      for (const body of TRANSIT_BODIES) {
        assert.equal(planets[body.key]?.length, 5, `${category}/${body.key} needs 5 variants`);
      }
      assert.equal(Object.keys(planets).length, TRANSIT_BODIES.length);
    }
    assert.equal(shortCopyLineCount(), 175);
  });

  it("has no repeated line across the whole bank", () => {
    const all = CATEGORIES.flatMap((category) =>
      Object.values(SHORT_COPY[category]).flatMap((lines) => lines ?? []),
    );
    assert.equal(new Set(all).size, all.length);
  });
});

describe("buildSocialFeed", () => {
  it("is deterministic for the same date and sky", () => {
    const positions = sky({ moon: 40, venus: 200 });
    const prior = sky({ moon: 28, venus: 199 });
    const a = buildSocialFeed("2026-09-19", positions, prior);
    const b = buildSocialFeed("2026-09-19", positions, prior);
    assert.deepEqual(a, b);
    assert.equal(a.date, "2026-09-19");
    assert.ok(a.signs.aries.longForm.general.length > 20);
    assert.ok(a.signs.aries.lucky);
    for (const category of CATEGORIES) {
      const line = a.signs.aries.shortForm[category];
      assert.equal(typeof line, "string", `${category} short line should be copy, not null`);
      assert.ok((line ?? "").length > 10);
      assert.equal(line, b.signs.aries.shortForm[category]);
    }
  });

  it("builds the date it was given rather than today", () => {
    const positions = sky({ moon: 40, venus: 200 });
    const prior = sky({ moon: 28, venus: 199 });
    const requested = buildSocialFeed("2026-09-19", positions, prior);
    const other = buildSocialFeed("2026-09-20", positions, prior);
    assert.equal(requested.date, "2026-09-19");
    assert.equal(other.date, "2026-09-20");
    // Same sky both times, so differing copy proves the date reaches the salt
    // and is not just echoed back in the envelope.
    assert.notDeepEqual(requested.signs, other.signs);
  });

  it("does not let the short line track the long-form variant", () => {
    const positions = sky({ moon: 40, venus: 200 });
    const feed = buildSocialFeed("2026-09-19", positions, positions);
    for (const slug of TROPICAL_SIGN_SLUGS) {
      const sign = feed.signs[slug];
      for (const category of CATEGORIES) {
        assert.equal(sign.longForm[category].includes(sign.shortForm[category] ?? "\u0000"), false);
      }
    }
  });

  /**
   * The bank is keyed by (category, planet) with 5 variants, so on a day when one
   * planet wins a category for more than 5 signs the 12 lines cannot all differ.
   * What must always hold: a sign's line comes from its own winning signal's bank,
   * so two signs only ever share a line when they share that winning planet.
   */
  it("draws each sign's short line from its own winning signal's bank", () => {
    const date = "2026-09-19";
    const positions = sky({ moon: 40, venus: 200 });
    const prior = sky({ moon: 28, venus: 199 });
    const feed = buildSocialFeed(date, positions, prior);
    const planetsPerLine = new Map<string, Set<string>>();
    for (const slug of TROPICAL_SIGN_SLUGS) {
      const reading = buildDailyReading(slug, date, "today", formatSkyDate(date), positions, prior);
      const planetKey = reading.signals.general?.planetKey;
      const line = feed.signs[slug].shortForm.general;
      assert.ok(planetKey, `${slug} has no general signal`);
      assert.ok(line, `${slug} has no general short line`);
      assert.ok(
        SHORT_COPY.general[planetKey]?.includes(line),
        `${slug}: "${line}" is not in the general/${planetKey} bank`,
      );
      const seen = planetsPerLine.get(line) ?? new Set<string>();
      seen.add(planetKey);
      planetsPerLine.set(line, seen);
    }
    for (const [line, planets] of Array.from(planetsPerLine.entries())) {
      const names = Array.from(planets).join(", ");
      assert.equal(planets.size, 1, `"${line}" was reused across planets ${names}`);
    }
  });
});

describe("horoscopeReadingPaths", () => {
  it("covers the hub and 12 signs × (today + 4 period URLs)", () => {
    const paths = horoscopeReadingPaths();
    assert.equal(paths.length, 61);
    assert.equal(paths[0], "/astrology/horoscope");
    assert.ok(paths.includes("/astrology/horoscope/aries"));
    assert.ok(paths.includes("/astrology/horoscope/aries/yesterday"));
    assert.ok(paths.includes("/astrology/horoscope/pisces/monthly"));
    assert.equal(
      paths.includes("/astrology/horoscope/aries/today"),
      false,
      "today is the bare sign URL, not /today",
    );
  });
});

describe("parseUtcDateParam", () => {
  it("accepts a real date and rejects anything else", () => {
    assert.equal(parseUtcDateParam("2026-09-19"), "2026-09-19");
    assert.equal(parseUtcDateParam("2026-02-30"), null);
    assert.equal(parseUtcDateParam("2026-9-19"), null);
    assert.equal(parseUtcDateParam("tomorrow"), null);
    assert.equal(parseUtcDateParam(""), null);
    assert.equal(parseUtcDateParam(null), null);
  });
});
