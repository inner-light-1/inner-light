// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildSkyEventsIcs, skyEventHref, type SkyEvent } from "./skyEvents";

describe("skyEventHref", () => {
  it("prefers explicit href and falls back by kind", () => {
    assert.equal(
      skyEventHref({
        id: "a",
        kind: "moon",
        title: "New Moon",
        summary: "x",
        startsAt: "2026-11-09T00:00:00.000Z",
        href: "/astrology/moon-phase",
      }),
      "/astrology/moon-phase",
    );
    assert.equal(
      skyEventHref({
        id: "b",
        kind: "retrograde",
        title: "Venus direct",
        summary: "x",
        startsAt: "2026-11-14T00:00:00.000Z",
      }),
      "/astrology/retrogrades-today",
    );
  });
});

describe("buildSkyEventsIcs", () => {
  it("emits VEVENT rows for dated sky events", () => {
    const events: SkyEvent[] = [
      {
        id: "merc-2027",
        kind: "retrograde",
        title: "Mercury retrograde",
        summary: "Test",
        startsAt: "2027-03-15T12:00:00.000Z",
        endsAt: "2027-04-07T12:00:00.000Z",
      },
    ];
    const ics = buildSkyEventsIcs(events);
    assert.match(ics, /BEGIN:VCALENDAR/);
    assert.match(ics, /BEGIN:VEVENT/);
    assert.match(ics, /SUMMARY:Mercury retrograde/);
    assert.match(ics, /DTSTART:20270315T120000Z/);
  });
});
