// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { skyFixture } from "@/lib/horoscope/compose";
import {
  LIVE_SKY_MAX_AGE_MS,
  clearLiveSkyMemoryForTests,
  readFreshLiveSky,
  rememberLiveSky,
} from "@/lib/horoscope/liveSkyMemory";

describe("liveSkyMemory", () => {
  it("serves last live sky within two hours and rejects older", () => {
    clearLiveSkyMemoryForTests();
    const sky = skyFixture({ moonSign: "virgo" });
    const t0 = Date.parse("2026-11-08T12:00:00.000Z");
    rememberLiveSky("2026-11-08", sky, t0);
    assert.ok(readFreshLiveSky("2026-11-08", t0 + 60_000));
    assert.equal(
      readFreshLiveSky("2026-11-08", t0 + LIVE_SKY_MAX_AGE_MS + 1),
      null,
    );
    clearLiveSkyMemoryForTests();
  });
});
