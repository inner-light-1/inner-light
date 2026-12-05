// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isValidNewsletterEmail } from "./newsletterEmail";

describe("isValidNewsletterEmail", () => {
  it("accepts a typical address", () => {
    assert.equal(isValidNewsletterEmail("you@example.com"), true);
  });

  it("rejects missing or malformed values", () => {
    assert.equal(isValidNewsletterEmail(""), false);
    assert.equal(isValidNewsletterEmail("not-an-email"), false);
    assert.equal(isValidNewsletterEmail("@example.com"), false);
    assert.equal(isValidNewsletterEmail("you@"), false);
    assert.equal(isValidNewsletterEmail("you @example.com"), false);
  });
});
