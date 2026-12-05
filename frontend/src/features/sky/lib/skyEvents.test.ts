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

  it("writes festivals as all-day dates and folds long lines", () => {
    const ics = buildSkyEventsIcs([
      {
        id: "navratri-2027",
        kind: "festival",
        title: "Sharad Navratri begins 2027",
        summary: "Ashvina Shukla Pratipada falls on 30 September 2027: Ghatasthapana day. Navratri runs to Dussehra.",
        startsAt: "2027-09-30T00:00:00.000Z",
        endsAt: "2027-10-08T23:59:59.000Z",
      },
    ]);
    assert.match(ics, /DTSTART;VALUE=DATE:20270930/);
    assert.match(ics, /DTEND;VALUE=DATE:20271009/);
    for (const line of ics.split("\r\n")) {
      assert.ok(Buffer.byteLength(line, "utf8") <= 75, line);
    }
  });
});

describe("skyEventHref defaults", () => {
  it("sends eclipse and other rows to the 2027 calendar", () => {
    assert.equal(
      skyEventHref({ id: "e", kind: "eclipse", title: "Eclipse", summary: "x", startsAt: "2027-08-02T10:07:00.000Z" }),
      "/astrology/2027-calendar",
    );
  });
});
