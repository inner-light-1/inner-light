// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { SkyEvent } from "@/features/sky/lib/skyEvents";
import { composeReading, skyFixture } from "@/lib/horoscope/compose";
import {
  composeMonthlyReading,
  composeWeeklyReading,
  monthIntroSentences,
} from "@/lib/horoscope/composePeriod";
import { assertMonthMetaComplete, getMonthMeta } from "@/lib/horoscope/loadMonthMeta";
import {
  HOROSCOPE_SIGN_SLUGS,
  type HoroscopeSignSlug,
} from "@/lib/horoscope/types";

function sky(
  partial: Parameters<typeof skyFixture>[0] = {},
): ReturnType<typeof skyFixture> {
  return skyFixture(partial);
}

const OLD_STRINGS = [
  "Say the plain version. Skip the clever one.",
  "This is a day about you",
  "A cleaner first move",
];

function collectSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

describe("month-meta", () => {
  it("has houses 1-12 for sun, new moon, and full moon", () => {
    assert.doesNotThrow(() => assertMonthMetaComplete(getMonthMeta()));
  });
});

describe("composeWeeklyReading", () => {
  it("builds seven day rows and a majority-house focus", () => {
    const weekDates = [
      "2026-10-05",
      "2026-10-06",
      "2026-10-07",
      "2026-10-08",
      "2026-10-09",
      "2026-10-10",
      "2026-10-11",
    ];
    const moons: HoroscopeSignSlug[] = [
      "scorpio",
      "scorpio",
      "scorpio",
      "sagittarius",
      "sagittarius",
      "sagittarius",
      "capricorn",
    ];
    const daily = weekDates.map((date, index) =>
      composeReading("scorpio", date, sky({ moonSign: moons[index] })),
    );
    const weekly = composeWeeklyReading("scorpio", weekDates, "5 Oct – 11 Oct", daily);
    assert.equal(weekly.days.length, 7);
    assert.match(weekly.intro, /waning crescent|waxing|full moon|new moon|quarter/i);
    assert.match(weekly.intro, /Moon in house/);
    assert.equal(weekly.focus.headline.length > 0, true);
    assert.equal(weekly.themeHeadline, weekly.focus.headline);
    const blob = [
      weekly.intro,
      ...weekly.days.map((day) => `${day.headline} ${day.paragraph}`),
      weekly.focus.headline,
      weekly.focus.love,
      weekly.focus.work,
      weekly.focus.money,
      weekly.focus.health,
      weekly.focus.doToday,
      weekly.focus.avoidToday,
      weekly.retroLine ?? "",
    ].join("\n");
    for (const old of OLD_STRINGS) {
      assert.equal(blob.includes(old), false, `old string still present: ${old}`);
    }
    // Cross-section advice lines must not repeat the old template pattern:
    // focus Do/Avoid must not also appear as a day paragraph.
    for (const day of weekly.days) {
      assert.notEqual(day.paragraph, weekly.focus.doToday);
      assert.notEqual(day.paragraph, weekly.focus.avoidToday);
    }
    const introSentences = collectSentences(weekly.intro);
    assert.equal(new Set(introSentences).size, introSentences.length);
  });

  it("keeps the supplied week and gives every day different text", () => {
    const weekDates = [
      "2026-10-19",
      "2026-10-20",
      "2026-10-21",
      "2026-10-22",
      "2026-10-23",
      "2026-10-24",
      "2026-10-25",
    ];
    const daily = weekDates.map((date) =>
      composeReading("aries", date, sky({ moonSign: "cancer", moonLongitude: 105 })),
    );
    const weekly = composeWeeklyReading("aries", weekDates, "19 Oct – 25 Oct", daily);
    assert.deepEqual(
      weekly.days.map((day) => day.date),
      weekDates,
    );
    assert.equal(weekly.weekDates.length, 7);
    const paragraphs = weekly.days.map((day) => day.paragraph);
    assert.equal(new Set(paragraphs).size, 7);
    for (const paragraph of paragraphs) {
      assert.match(paragraph, /Cancer|Traditional ruler/);
    }
  });
});

describe("composeMonthlyReading", () => {
  it("gives each sign a different October intro from sunHouse", () => {
    const events: SkyEvent[] = [
      {
        id: "sun-enters-scorpio-2026",
        kind: "other",
        title: "Sun enters Scorpio",
        summary: "ingress",
        startsAt: "2026-10-23T09:38:00.000Z",
        bodySign: "scorpio",
      },
      {
        id: "new-moon-2026-10-10",
        kind: "moon",
        title: "New Moon",
        summary: "nm",
        startsAt: "2026-10-10T15:50:00.000Z",
        bodySign: "libra",
      },
      {
        id: "full-moon-2026-10-26",
        kind: "moon",
        title: "Full Moon",
        summary: "fm",
        startsAt: "2026-10-26T04:11:00.000Z",
        bodySign: "taurus",
      },
      {
        id: "mercury-rx-scorpio-2026",
        kind: "retrograde",
        title: "Mercury retrograde in Scorpio",
        summary: "rx",
        startsAt: "2026-10-24T07:12:00.000Z",
        href: "/blog/mercury-retrograde-scorpio-each-sign",
      },
    ];
    const intros = new Set<string>();
    for (const sign of HOROSCOPE_SIGN_SLUGS) {
      const monthly = composeMonthlyReading(sign, "2026-10", "October 2026", "libra", events);
      assert.equal(monthly.sunBlocks.length >= 1, true);
      assert.equal(monthly.keyDates.length, 2);
      assert.equal(monthly.stations.length, 1);
      const intro = monthIntroSentences(monthly).join(" ");
      intros.add(intro);
      for (const old of OLD_STRINGS) {
        assert.equal(intro.includes(old), false, `${sign} still has ${old}`);
      }
    }
    assert.equal(intros.size, 12);
  });
});
