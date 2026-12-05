// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  cleanMalformedPath,
  stripReactKeyLabelPath,
  stripTrailingCivilDatePath,
} from "./malformedPaths";

describe("stripTrailingCivilDatePath", () => {
  it("strips a civil date glued onto guide and blog slugs", () => {
    assert.equal(stripTrailingCivilDatePath("/guides/dhanteras-2026-11-07"), "/guides/dhanteras");
    assert.equal(
      stripTrailingCivilDatePath("/guides/karwa-chauth-2026-2026-10-29"),
      "/guides/karwa-chauth-2026",
    );
    assert.equal(
      stripTrailingCivilDatePath("/blog/diwali-2026-lakshmi-puja-time-by-city-2026-11-08"),
      "/blog/diwali-2026-lakshmi-puja-time-by-city",
    );
  });

  it("leaves real slugs that only end in a year alone", () => {
    assert.equal(stripTrailingCivilDatePath("/guides/karwa-chauth-2026"), null);
    assert.equal(stripTrailingCivilDatePath("/guides/dhanteras"), null);
  });
});

describe("stripReactKeyLabelPath", () => {
  it("strips href:label React-key leaks", () => {
    assert.equal(stripReactKeyLabelPath("/astrology/synastry:Synastry"), "/astrology/synastry");
    assert.equal(stripReactKeyLabelPath("/numerology:Numerology"), "/numerology");
    assert.equal(
      stripReactKeyLabelPath("/astrology/birth-chart:Vedic Birth Chart"),
      "/astrology/birth-chart",
    );
  });

  it("ignores normal paths and non-label colons", () => {
    assert.equal(stripReactKeyLabelPath("/astrology/synastry"), null);
    assert.equal(stripReactKeyLabelPath("/foo:bar/baz"), null);
  });
});

describe("cleanMalformedPath", () => {
  it("prefers the civil-date strip when both could apply", () => {
    assert.equal(cleanMalformedPath("/guides/dhanteras-2026-11-07"), "/guides/dhanteras");
  });
});
