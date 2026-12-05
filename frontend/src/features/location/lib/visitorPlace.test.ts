// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  isCompleteVisitorPlace,
  resolveVisitorPlace,
  type GeoApiResponse,
  type VisitorPlace,
} from "@/features/location/lib/visitorPlace";

const emptyDefault = {
  city: "",
  country: "",
  latitude: null as number | null,
  longitude: null as number | null,
};

describe("visitor place precedence", () => {
  it("uses a saved localStorage place first", async () => {
    const saved: VisitorPlace = {
      city: "Pune",
      country: "India",
      latitude: 18.5,
      longitude: 73.8,
      source: "manual",
    };
    const result = await resolveVisitorPlace({
      pageDefault: emptyDefault,
      readSaved: () => saved,
      fetchGeo: async () => {
        throw new Error("geo must not run when saved exists");
      },
    });
    assert.equal(result.source, "saved");
    assert.equal(result.place?.city, "Pune");
  });

  it("falls back to IP geo when nothing is saved and the page default is empty", async () => {
    const store: { saved: VisitorPlace | null } = { saved: null };
    const geo: GeoApiResponse = {
      available: true,
      city: "Bengaluru",
      country: "IN",
      latitude: 12.97,
      longitude: 77.59,
      timezone: "Asia/Kolkata",
    };
    const result = await resolveVisitorPlace({
      pageDefault: emptyDefault,
      readSaved: () => store.saved,
      writeSaved: (place) => {
        store.saved = place;
      },
      fetchGeo: async () => geo,
      geoAttempted: () => false,
      markGeoAttempted: () => undefined,
    });
    assert.equal(result.source, "ip");
    assert.equal(result.place?.city, "Bengaluru");
    assert.equal(store.saved?.source, "ip");
    assert.equal(store.saved?.latitude, 12.97);
  });

  it("keeps a page URL default and does not call geo when the form already has a place", async () => {
    let geoCalls = 0;
    const result = await resolveVisitorPlace({
      pageDefault: {
        city: "Delhi",
        country: "India",
        latitude: null,
        longitude: null,
      },
      readSaved: () => null,
      fetchGeo: async () => {
        geoCalls += 1;
        return { available: false };
      },
    });
    assert.equal(result.source, "default");
    assert.equal(result.place?.city, "Delhi");
    assert.equal(geoCalls, 0);
  });

  it("falls through to empty default when IP geo is unavailable", async () => {
    const result = await resolveVisitorPlace({
      pageDefault: emptyDefault,
      readSaved: () => null,
      fetchGeo: async () => ({ available: false }),
      geoAttempted: () => false,
      markGeoAttempted: () => undefined,
    });
    assert.equal(result.source, "default");
    assert.equal(result.place, null);
  });

  it("does not call geo again in the same session after an attempt", async () => {
    let geoCalls = 0;
    const result = await resolveVisitorPlace({
      pageDefault: emptyDefault,
      readSaved: () => null,
      fetchGeo: async () => {
        geoCalls += 1;
        return { available: false };
      },
      geoAttempted: () => true,
      markGeoAttempted: () => undefined,
    });
    assert.equal(result.source, "default");
    assert.equal(geoCalls, 0);
  });

  it("treats coordinates alone as a complete place", () => {
    assert.equal(
      isCompleteVisitorPlace({
        city: "Current location",
        country: "Local",
        latitude: 1,
        longitude: 2,
      }),
      true,
    );
    assert.equal(
      isCompleteVisitorPlace({
        city: "",
        country: "",
        latitude: 1,
        longitude: 2,
      }),
      true,
    );
    assert.equal(
      isCompleteVisitorPlace({
        city: "Delhi",
        country: "",
        latitude: null,
        longitude: null,
      }),
      false,
    );
  });
});
