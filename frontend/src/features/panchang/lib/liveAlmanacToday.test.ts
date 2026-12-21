// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  DEFAULT_ALMANAC_TIMEZONE,
  resolveAlmanacTimezone,
  resolveLiveAlmanacToday,
  shouldRolloverToLiveToday,
} from "./liveAlmanacToday";

describe("resolveAlmanacTimezone", () => {
  it("resolves listed city timezones and defaults hub pages to Asia/Kolkata", () => {
    assert.equal(resolveAlmanacTimezone("los-angeles"), "America/Los_Angeles");
    assert.equal(resolveAlmanacTimezone("sharjah"), "Asia/Dubai");
    assert.equal(resolveAlmanacTimezone("delhi"), "Asia/Kolkata");
    assert.equal(resolveAlmanacTimezone(undefined), DEFAULT_ALMANAC_TIMEZONE);
    assert.equal(resolveAlmanacTimezone("unknown-city"), DEFAULT_ALMANAC_TIMEZONE);
    assert.equal(resolveAlmanacTimezone("delhi", "America/New_York"), "America/New_York");
  });
});

describe("resolveLiveAlmanacToday across timezones 1–3 days after build", () => {
  // Static build snapshot: 2026-12-20 10:58 IST = 2026-12-20T05:28:00Z
  // At build time: LA = 2026-12-19, Sharjah = 2026-12-20, Delhi = 2026-12-20.
  const buildAt = new Date("2026-12-20T05:28:00Z");
  const buildDates = {
    la: resolveLiveAlmanacToday("America/Los_Angeles", buildAt),
    sharjah: resolveLiveAlmanacToday("Asia/Dubai", buildAt),
    delhi: resolveLiveAlmanacToday("Asia/Kolkata", buildAt),
  };

  it("matches the build-time civil dates across LA, Sharjah, and Delhi", () => {
    assert.equal(buildDates.la, "2026-12-19");
    assert.equal(buildDates.sharjah, "2026-12-20");
    assert.equal(buildDates.delhi, "2026-12-20");
  });

  it("advances +1 day after build (2026-12-21 09:18 IST)", () => {
    const dayPlus1 = new Date("2026-12-21T03:48:00Z");
    const la = resolveLiveAlmanacToday("America/Los_Angeles", dayPlus1);
    const sharjah = resolveLiveAlmanacToday("Asia/Dubai", dayPlus1);
    const delhi = resolveLiveAlmanacToday("Asia/Kolkata", dayPlus1);

    assert.equal(la, "2026-12-20");
    assert.equal(sharjah, "2026-12-21");
    assert.equal(delhi, "2026-12-21");

    assert.equal(shouldRolloverToLiveToday({ buildToday: buildDates.la, liveToday: la, urlDateParam: null }), true);
    assert.equal(shouldRolloverToLiveToday({ buildToday: buildDates.sharjah, liveToday: sharjah, urlDateParam: null }), true);
    assert.equal(shouldRolloverToLiveToday({ buildToday: buildDates.delhi, liveToday: delhi, urlDateParam: null }), true);
  });

  it("advances +2 and +3 days after build across all three timezones", () => {
    const dayPlus2 = new Date("2026-12-22T03:48:00Z");
    assert.equal(resolveLiveAlmanacToday("America/Los_Angeles", dayPlus2), "2026-12-21");
    assert.equal(resolveLiveAlmanacToday("Asia/Dubai", dayPlus2), "2026-12-22");
    assert.equal(resolveLiveAlmanacToday("Asia/Kolkata", dayPlus2), "2026-12-22");

    const dayPlus3 = new Date("2026-12-23T03:48:00Z");
    assert.equal(resolveLiveAlmanacToday("America/Los_Angeles", dayPlus3), "2026-12-22");
    assert.equal(resolveLiveAlmanacToday("Asia/Dubai", dayPlus3), "2026-12-23");
    assert.equal(resolveLiveAlmanacToday("Asia/Kolkata", dayPlus3), "2026-12-23");
  });

  it("does not roll over when ?date= is explicitly specified or on the build day itself", () => {
    assert.equal(
      shouldRolloverToLiveToday({
        buildToday: "2026-12-20",
        liveToday: "2026-12-21",
        urlDateParam: "2026-12-18",
      }),
      false,
    );
    assert.equal(
      shouldRolloverToLiveToday({
        buildToday: "2026-12-20",
        liveToday: "2026-12-20",
        urlDateParam: null,
      }),
      false,
    );
  });
});
