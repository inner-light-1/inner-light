import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DEFAULT_PUBLIC_API_ORIGIN, normalizePublicApiOrigin } from "./publicOrigin";

describe("publicOrigin", () => {
  it("defaults to same-origin (Worker proxy)", () => {
    assert.equal(DEFAULT_PUBLIC_API_ORIGIN, "");
    assert.equal(normalizePublicApiOrigin(undefined), "");
    assert.equal(normalizePublicApiOrigin("   "), "");
  });

  it("trims whitespace and trailing slashes from overrides", () => {
    assert.equal(normalizePublicApiOrigin(" http://127.0.0.1:8001/ "), "http://127.0.0.1:8001");
  });
});
