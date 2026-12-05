// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  OG_RAW_MAX,
  OG_SUBTITLE_MAX,
  OG_TITLE_MAX,
  parseOgImageText,
  sanitizeOgText,
} from "./ogText";

describe("sanitizeOgText", () => {
  it("strips disallowed characters and caps length", () => {
    assert.equal(sanitizeOgText("Sun <b>sign</b>!", 70), "Sun sign!");
    assert.equal(sanitizeOgText("Moon {phase} | today", 70), "Moon phase today");
    assert.equal(sanitizeOgText("A".repeat(100), OG_TITLE_MAX).length, OG_TITLE_MAX);
    assert.equal(sanitizeOgText("  Mercury   retrograde  ", 70), "Mercury retrograde");
  });
});

describe("parseOgImageText", () => {
  it("applies defaults and allowlists", () => {
    const empty = parseOgImageText(null, null);
    assert.equal(empty.ok, true);
    if (empty.ok) {
      assert.equal(empty.title, "Inner Light");
      assert.match(empty.subtitle, /Astrology/);
    }

    const custom = parseOgImageText("Scorpio season 2026!", "Dates & meaning");
    assert.equal(custom.ok, true);
    if (custom.ok) {
      assert.equal(custom.title, "Scorpio season 2026!");
      assert.equal(custom.subtitle, "Dates & meaning");
    }
  });

  it("rejects absurd raw query lengths", () => {
    const bad = parseOgImageText("x".repeat(OG_RAW_MAX + 1), null);
    assert.equal(bad.ok, false);
    if (!bad.ok) assert.equal(bad.status, 400);
  });

  it("caps sanitized subtitle", () => {
    const long = parseOgImageText("Title", "x".repeat(OG_SUBTITLE_MAX + 20));
    assert.equal(long.ok, true);
    if (long.ok) assert.equal(long.subtitle.length, OG_SUBTITLE_MAX);
  });
});
