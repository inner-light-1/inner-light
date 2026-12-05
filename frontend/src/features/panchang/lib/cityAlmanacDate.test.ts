// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  cityAlmanacBasePath,
  cityAlmanacDate,
  cityAlmanacFormHref,
  cityAlmanacHref,
  dateForAlmanacDay,
  parseAlmanacDateParam,
  resolveCityAlmanacDate,
} from "./cityAlmanacDate";
import { civilDateInZone } from "./civilTime";

const MUMBAI = {
  slug: "mumbai",
  name: "Mumbai",
  country: "India",
  latitude: 19.05,
  longitude: 72.87,
  timezone: "Asia/Kolkata",
} as const;

const LOS_ANGELES = {
  ...MUMBAI,
  slug: "los-angeles",
  name: "Los Angeles",
  timezone: "America/Los_Angeles",
};

describe("civilDateInZone around local midnight", () => {
  it("rolls Mumbai to the next civil date at 00:00 IST, not at UTC midnight", () => {
    const beforeIstMidnight = new Date("2026-09-14T18:29:00Z");
    const atIstMidnight = new Date("2026-09-14T18:30:00Z");
    assert.equal(civilDateInZone("Asia/Kolkata", beforeIstMidnight), "2026-09-14");
    assert.equal(civilDateInZone("Asia/Kolkata", atIstMidnight), "2026-09-15");
    assert.equal(cityAlmanacDate(MUMBAI, beforeIstMidnight), "2026-09-14");
    assert.equal(cityAlmanacDate(MUMBAI, atIstMidnight), "2026-09-15");
  });

  it("keeps Los Angeles on the previous date while Mumbai is already the next morning", () => {
    const instant = new Date("2026-09-14T18:30:00Z");
    assert.equal(cityAlmanacDate(MUMBAI, instant), "2026-09-15");
    assert.equal(cityAlmanacDate(LOS_ANGELES, instant), "2026-09-14");
  });

  it("rolls Los Angeles at 07:00 UTC during PDT (00:00 local)", () => {
    const before = new Date("2026-09-15T06:59:00Z");
    const after = new Date("2026-09-15T07:00:00Z");
    assert.equal(cityAlmanacDate(LOS_ANGELES, before), "2026-09-14");
    assert.equal(cityAlmanacDate(LOS_ANGELES, after), "2026-09-15");
  });

  it("does not treat UTC midnight as Mumbai's date change", () => {
    const utcMidnight = new Date("2026-09-15T00:00:00Z");
    assert.equal(cityAlmanacDate(MUMBAI, utcMidnight), "2026-09-15");
    assert.equal(cityAlmanacDate(LOS_ANGELES, utcMidnight), "2026-09-14");
  });
});

describe("city almanac date URLs", () => {
  it("omits ?date= when the requested day is city-local today", () => {
    assert.equal(cityAlmanacHref("/panchang/mumbai", "2026-09-15", "2026-09-15"), "/panchang/mumbai");
  });

  it("uses ?date= for every non-today day (no /yesterday|/tomorrow paths)", () => {
    assert.equal(dateForAlmanacDay("yesterday", "2026-09-15"), "2026-09-14");
    assert.equal(dateForAlmanacDay("tomorrow", "2026-09-15"), "2026-09-16");
    assert.equal(
      cityAlmanacHref("/panchang/mumbai", "2026-09-14", "2026-09-15"),
      "/panchang/mumbai?date=2026-09-14",
    );
    assert.equal(
      cityAlmanacHref("/panchang/mumbai", "2026-09-16", "2026-09-15"),
      "/panchang/mumbai?date=2026-09-16",
    );
    assert.equal(
      cityAlmanacHref("/panchang/mumbai", "2026-09-10", "2026-09-15"),
      "/panchang/mumbai?date=2026-09-10",
    );
  });

  it("rejects impossible calendar dates", () => {
    assert.equal(parseAlmanacDateParam("2026-09-15"), "2026-09-15");
    assert.equal(parseAlmanacDateParam("2026-02-30"), undefined);
    assert.equal(parseAlmanacDateParam("tomorrow"), undefined);
  });

  it("treats a missing or invalid param as city-local today", () => {
    const at = new Date("2026-09-14T18:30:00Z");
    const missing = resolveCityAlmanacDate(MUMBAI, undefined, at);
    assert.equal(missing.today, "2026-09-15");
    assert.equal(missing.date, "2026-09-15");
    assert.equal(missing.isToday, true);

    const invalid = resolveCityAlmanacDate(MUMBAI, "nope", at);
    assert.equal(invalid.isToday, true);

    const explicit = resolveCityAlmanacDate(MUMBAI, "2026-09-14", at);
    assert.equal(explicit.date, "2026-09-14");
    assert.equal(explicit.isToday, false);
  });

  it("uses the same path prefix for panchang and choghadiya", () => {
    assert.equal(cityAlmanacBasePath("panchang", "mumbai"), "/panchang/mumbai");
    assert.equal(cityAlmanacBasePath("choghadiya", "mumbai"), "/panchang/choghadiya/mumbai");
  });

  it("moves to the matching city slug when the form place is a listed city", () => {
    assert.equal(
      cityAlmanacFormHref(
        "panchang",
        "mumbai",
        { date: "2026-09-14", city: "Delhi", country: "India" },
        "2026-09-15",
      ),
      "/panchang/delhi?date=2026-09-14",
    );
    assert.equal(
      cityAlmanacFormHref(
        "choghadiya",
        "mumbai",
        { date: "2026-09-15", city: "Nowhere", country: "Narnia" },
        "2026-09-15",
      ),
      "/panchang/choghadiya/mumbai",
    );
  });
});
