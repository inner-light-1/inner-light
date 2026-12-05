// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DEFAULT_PUBLIC_API_ORIGIN, normalizePublicApiOrigin } from "./publicOrigin";

describe("publicOrigin", () => {
  it("defaults to the production API origin", () => {
    assert.equal(DEFAULT_PUBLIC_API_ORIGIN, "https://api.inner-light.live");
    assert.equal(normalizePublicApiOrigin(undefined), DEFAULT_PUBLIC_API_ORIGIN);
    assert.equal(normalizePublicApiOrigin("   "), DEFAULT_PUBLIC_API_ORIGIN);
  });

  it("trims whitespace and trailing slashes from overrides", () => {
    assert.equal(normalizePublicApiOrigin(" http://127.0.0.1:8001/ "), "http://127.0.0.1:8001");
  });
});
