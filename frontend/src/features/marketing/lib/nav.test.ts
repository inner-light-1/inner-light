// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ASTROLOGY_LINKS, NUMEROLOGY_LINKS, PANCHANG_LINKS } from "@/features/marketing/lib/nav";

describe("main menu", () => {
  it("lists Western tools before Vedic tools", () => {
    const labels = ASTROLOGY_LINKS.map((item) => item.label);
    const vedicStart = labels.indexOf("Vedic Birth Chart (Kundli)");
    assert.ok(vedicStart > 0);
    assert.deepEqual(labels.slice(0, vedicStart), [
      "Natal Chart",
      "Sun Sign",
      "Zodiac Compatibility",
      "Love Calculator",
      "Synastry",
    ]);
    assert.deepEqual(labels.slice(vedicStart), [
      "Vedic Birth Chart (Kundli)",
      "Moon Sign",
      "Ascendant",
      "Navamsha",
      "Dasha",
    ]);
  });

  it("leaves Panchang, Choghadiya, and Numerology in place", () => {
    assert.deepEqual(
      PANCHANG_LINKS.map((item) => item.label),
      ["Panchang", "Choghadiya", "Rahu Kaal", "Abhijit Muhurta"],
    );
    assert.deepEqual(
      NUMEROLOGY_LINKS.map((item) => item.label),
      ["Numerology", "Life Path"],
    );
  });
});
