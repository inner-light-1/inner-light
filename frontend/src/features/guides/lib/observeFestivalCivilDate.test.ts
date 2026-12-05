// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  dhanterasBlogRow,
  diwaliFiveDayBlogRow,
  observeFestivalCivilDate,
  observeFestivalDate,
} from "@/features/guides/lib/observeFestivalCivilDate";
import { civilDateForCity, getFestivalGuide } from "@/features/guides/content/festivals2026";

describe("observeFestivalCivilDate 2026 (DrikPanchang cross-check)", () => {
  it("matches Delhi and New York classical dates", () => {
    assert.equal(observeFestivalDate("dhanteras", "delhi"), "2026-11-06");
    assert.equal(observeFestivalDate("dhanteras", "new-york"), "2026-11-06");
    assert.equal(observeFestivalDate("diwali", "delhi"), "2026-11-08");
    assert.equal(observeFestivalDate("diwali", "new-york"), "2026-11-08");
    assert.equal(observeFestivalDate("naraka-chaturdashi", "delhi"), "2026-11-08");
    assert.equal(observeFestivalDate("naraka-chaturdashi", "new-york"), "2026-11-07");
    assert.equal(observeFestivalDate("govardhan-puja", "delhi"), "2026-11-10");
    assert.equal(observeFestivalDate("govardhan-puja", "new-york"), "2026-11-09");
    assert.equal(observeFestivalDate("bhai-dooj", "delhi"), "2026-11-11");
    assert.equal(observeFestivalDate("bhai-dooj", "new-york"), "2026-11-10");
  });

  it("returns rule and tithi bounds", () => {
    const row = observeFestivalCivilDate("dhanteras", "delhi");
    assert.match(row.rule, /Pradosh/i);
    assert.ok(row.tithiStart.startsWith("2026-11-"));
    assert.ok(row.tithiEnd.startsWith("2026-11-"));
  });

  it("keeps guides and civilDateForCity on the same dates", () => {
    const dhanteras = getFestivalGuide("dhanteras");
    const bhai = getFestivalGuide("bhai-dooj");
    assert.ok(dhanteras);
    assert.ok(bhai);
    assert.equal(dhanteras.date, "2026-11-06");
    assert.equal(civilDateForCity(dhanteras, "delhi"), "2026-11-06");
    assert.equal(civilDateForCity(dhanteras, "new-york"), "2026-11-06");
    assert.equal(civilDateForCity(bhai, "delhi"), "2026-11-11");
    assert.equal(civilDateForCity(bhai, "new-york"), "2026-11-10");
    assert.equal(civilDateForCity(bhai, "los-angeles"), "2026-11-10");
    assert.equal(dhanteras.sunrise, "06:36:22");
    assert.equal(dhanteras.sunset, "17:32:46");
    assert.equal(dhanteras.moonrise, "03:40:42");
  });

  it("prints blog rows from the engine clocks", () => {
    assert.equal(
      dhanterasBlogRow("delhi"),
      "| Delhi | Fri 6 Nov | 5:32 pm | 5:32 pm to 7:56 pm |",
    );
    assert.equal(
      diwaliFiveDayBlogRow("dubai"),
      "| Dubai | Fri 6 Nov | Sun 8 Nov | Sun 8 Nov | Tue 10 Nov | Tue 10 Nov |",
    );
    assert.equal(
      diwaliFiveDayBlogRow("london"),
      "| London | Fri 6 Nov | Sat 7 Nov | Sun 8 Nov | Mon 9 Nov | Tue 10 Nov |",
    );
  });
});
