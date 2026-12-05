// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isConcreteAppRouteSegment } from "./appRouteSegments";

describe("isConcreteAppRouteSegment", () => {
  it("accepts concrete guide folders", () => {
    assert.equal(isConcreteAppRouteSegment("eid-al-fitr-2027"), true);
    assert.equal(isConcreteAppRouteSegment("diwali-muhurat-2026"), true);
  });

  it("rejects App Router dynamic segments so they cannot become literal URLs", () => {
    assert.equal(isConcreteAppRouteSegment("[slug]"), false);
    assert.equal(isConcreteAppRouteSegment("[city]"), false);
    assert.equal(isConcreteAppRouteSegment("guides-[slug]"), false);
  });
});
