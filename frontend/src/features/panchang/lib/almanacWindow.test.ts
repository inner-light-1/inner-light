// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { civilDateInZone } from "./civilTime";
import { almanacWindowDates } from "./almanacWindow";

describe("almanacWindowDates", () => {
  it("covers city-local today for US Central/Pacific at the 05:34 UTC daily build", () => {
    const at = new Date("2026-12-19T05:34:00.000Z");
    const dates = almanacWindowDates(at, 7);
    assert.equal(civilDateInZone("America/Los_Angeles", at), "2026-12-18");
    assert.equal(civilDateInZone("America/Chicago", at), "2026-12-18");
    assert.equal(civilDateInZone("America/New_York", at), "2026-12-19");
    for (const localToday of ["2026-12-18", "2026-12-19"]) {
      assert.ok(dates.includes(localToday), localToday);
    }
    assert.equal(dates[0], "2026-12-18");
    assert.equal(dates[dates.length - 1], "2026-12-26");
  });
});
