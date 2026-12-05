// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  GA_CONSENT_STORAGE_KEY,
  GA_MEASUREMENT_ID,
  gaBootstrapScript,
  isGaConsentChoice,
  redactAnalyticsUrl,
} from "@/lib/monitoring/ga";

describe("redactAnalyticsUrl", () => {
  it("strips the entire query string from a birth-chart URL", () => {
    const before =
      "https://innerlight.example/astrology/birth-chart?name=Priya&gender=female&date=1990-05-15&time=14%3A30&city=Mumbai&country=India&house=W&ayanamsha=lahiri&system=vedic";
    const after = redactAnalyticsUrl(before);
    assert.equal(after, "https://innerlight.example/astrology/birth-chart");
  });

  it("strips unrelated query params too", () => {
    const before =
      "https://innerlight.example/astrology/birth-chart?date=1990-05-15&utm_source=newsletter&ref=home";
    const after = redactAnalyticsUrl(before);
    assert.equal(after, "https://innerlight.example/astrology/birth-chart");
  });

  it("strips panchang location query params", () => {
    const before =
      "https://innerlight.example/panchang?date=2026-09-20&city=Delhi&country=India&lat=28.6&lon=77.2";
    const after = redactAnalyticsUrl(before);
    assert.equal(after, "https://innerlight.example/panchang");
  });
});

describe("gaBootstrapScript", () => {
  it("embeds the measurement id and strips query from page_location", () => {
    assert.match(gaBootstrapScript, new RegExp(GA_MEASUREMENT_ID));
    assert.match(gaBootstrapScript, /send_page_view:\s*false/);
    assert.match(gaBootstrapScript, /page_location/);
    assert.match(gaBootstrapScript, /location\.pathname/);
  });
});

describe("analytics consent helpers", () => {
  it("exposes a stable localStorage key", () => {
    assert.equal(GA_CONSENT_STORAGE_KEY, "inner-light-analytics-consent");
  });

  it("accepts only accepted or declined", () => {
    assert.equal(isGaConsentChoice("accepted"), true);
    assert.equal(isGaConsentChoice("declined"), true);
    assert.equal(isGaConsentChoice(null), false);
    assert.equal(isGaConsentChoice("maybe"), false);
  });
});
