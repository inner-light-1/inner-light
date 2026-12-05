// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  AUTHOR_ABOUT_PATH,
  AUTHOR_BIO,
  AUTHOR_EMAIL,
  AUTHOR_NAME,
} from "./author";

describe("author config", () => {
  it("exposes honest identity fields", () => {
    assert.equal(AUTHOR_NAME, "Aanukul Mishra");
    assert.equal(AUTHOR_ABOUT_PATH, "/author/aanukul-mishra");
    assert.equal(AUTHOR_EMAIL, "support@inner-light.live");
    assert.match(AUTHOR_BIO, /not a professional astrologer/i);
    assert.match(AUTHOR_BIO, /Swiss Ephemeris/i);
    assert.doesNotMatch(AUTHOR_BIO, /astrologer and founder/i);
  });
});
