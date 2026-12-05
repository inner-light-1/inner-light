import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  describeNextStation,
  describeStationPlace,
  mercuryStationsFromSkyEvents,
  mercuryStatusFromStations,
  type MercuryStationRow,
} from "./mercuryStatus";

const ROWS: MercuryStationRow[] = [
  { planet: "uranus", event: "stations direct", utc: "2026-02-04T02:33Z", sign: "Taurus", degree: 27, minute: 27 },
  { planet: "mercury", event: "stations retrograde", utc: "2026-10-24T07:12Z", sign: "Scorpio", degree: 29, minute: 7 },
  { planet: "mercury", event: "stations direct", utc: "2026-11-13T15:53Z", sign: "Scorpio", degree: 13, minute: 20 },
  { planet: "mercury", event: "stations retrograde", utc: "2027-02-09T17:36Z", sign: "Pisces", degree: 5, minute: 58 },
];

describe("mercuryStatusFromStations", () => {
  it("is retrograde between a retrograde and direct station and names the direct turn", () => {
    const status = mercuryStatusFromStations(ROWS, Date.parse("2026-11-01T12:00:00Z"));
    assert.equal(status?.retrograde, true);
    assert.equal(status?.next?.turn, "direct");
    assert.equal(status?.next?.date, "2026-11-13");
    assert.equal(status?.next?.time, "15:53");
    assert.equal(describeNextStation(status?.next ?? null), "Stations direct 13 Nov 2026, 15:53 UTC");
    assert.equal(describeStationPlace(status?.next ?? null), "Scorpio 13\u00B020\u2032");
  });

  it("is direct after a direct station and names the next retrograde", () => {
    const status = mercuryStatusFromStations(ROWS, Date.parse("2026-12-05T12:00:00Z"));
    assert.equal(status?.retrograde, false);
    assert.equal(status?.next?.turn, "retrograde");
    assert.equal(status?.next?.date, "2027-02-09");
  });

  it("returns null next after the last station and null with no Mercury rows", () => {
    const after = mercuryStatusFromStations(ROWS, Date.parse("2027-03-01T12:00:00Z"));
    assert.equal(after?.retrograde, true);
    assert.equal(after?.next, null);
    assert.equal(mercuryStatusFromStations([ROWS[0]], Date.now()), null);
  });
});

describe("mercuryStationsFromSkyEvents", () => {
  it("builds station pairs from complete Mercury windows and skips shadow rows", () => {
    const rows = mercuryStationsFromSkyEvents([
      { id: "mercury-rx-scorpio-2026-pre-shadow", kind: "retrograde", title: "Mercury pre-shadow in Scorpio", startsAt: "2026-10-04T09:09:00.000Z" },
      { id: "mercury-rx-scorpio-2026", kind: "retrograde", title: "Mercury retrograde in Scorpio", startsAt: "2026-10-24T07:12:00.000Z", endsAt: "2026-11-13T15:53:00.000Z" },
      { id: "mercury-rx-2027-02-09", kind: "retrograde", title: "Mercury stations retrograde", startsAt: "2027-02-09T17:36:00.000Z" },
      { id: "venus-rx", kind: "retrograde", title: "Venus", startsAt: "2026-10-25T00:00:00.000Z", endsAt: "2026-11-01T00:00:00.000Z" },
    ]);
    assert.equal(rows.length, 2);
    const status = mercuryStatusFromStations(rows, Date.parse("2026-11-01T12:00:00Z"));
    assert.equal(status?.retrograde, true);
    assert.equal(describeStationPlace(status?.next ?? null), null);
  });
});
