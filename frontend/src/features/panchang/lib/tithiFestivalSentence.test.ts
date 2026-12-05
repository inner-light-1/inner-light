// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  pakshaForTithiIndex,
  tithiFestivalSentence,
} from "@/features/panchang/lib/tithiFestivalSentence";

describe("pakshaForTithiIndex", () => {
  it("maps 1-15 to shukla and 16-30 to krishna", () => {
    assert.equal(pakshaForTithiIndex(1), "shukla");
    assert.equal(pakshaForTithiIndex(9), "shukla");
    assert.equal(pakshaForTithiIndex(15), "shukla");
    assert.equal(pakshaForTithiIndex(16), "krishna");
    assert.equal(pakshaForTithiIndex(24), "krishna");
    assert.equal(pakshaForTithiIndex(30), "krishna");
  });
});

describe("tithiFestivalSentence", () => {
  it("names Maha Navami on Ashwin Shukla Navami in Sharad Navratri", () => {
    const line = tithiFestivalSentence({
      date: "2026-10-20",
      tithiIndex: 9,
      tithiName: "Navami",
      citySlug: "delhi",
    });
    assert.match(line, /Maha Navami/);
    // In 2026 Delhi, Dussehra (Aparahna Dashami) shares this civil day, so no "follows" note.
    assert.doesNotMatch(line, /Rama Navami/);
  });

  it("uses the city civil date for Maha Navami", () => {
    const line = tithiFestivalSentence({
      date: "2026-10-19",
      tithiIndex: 9,
      tithiName: "Navami",
      citySlug: "new-york",
    });
    assert.match(line, /Maha Navami/);
  });

  it("does not name Rama Navami on Ashwin Shukla Navami", () => {
    const line = tithiFestivalSentence({
      date: "2026-10-20",
      tithiIndex: 9,
      tithiName: "Navami",
    });
    assert.doesNotMatch(line, /Rama Navami/);
  });

  it("names Rama Navami only for Chaitra Shukla Navami near the Ram Navami seed", () => {
    const line = tithiFestivalSentence({
      date: "2026-03-27",
      tithiIndex: 9,
      tithiName: "Navami",
      citySlug: "delhi",
    });
    assert.match(line, /Rama Navami/);
    assert.doesNotMatch(line, /Maha Navami/);
  });

  it("does not name a festival for an ordinary Navami", () => {
    const line = tithiFestivalSentence({
      date: "2026-06-15",
      tithiIndex: 9,
      tithiName: "Navami",
      citySlug: "delhi",
    });
    assert.equal(line, "");
  });

  it("does not name Janmashtami on Shukla Ashtami", () => {
    const line = tithiFestivalSentence({
      date: "2026-09-04",
      tithiIndex: 8,
      tithiName: "Ashtami",
      citySlug: "delhi",
    });
    assert.equal(line, "");
  });

  it("names Janmashtami on Krishna Ashtami at the seed date", () => {
    const line = tithiFestivalSentence({
      date: "2026-09-04",
      tithiIndex: 23,
      tithiName: "Ashtami",
      citySlug: "delhi",
    });
    assert.match(line, /Janmashtami/);
  });

  it("names Dussehra on Ashwin Shukla Dashami at the engine civil date", () => {
    const line = tithiFestivalSentence({
      date: "2026-10-20",
      tithiIndex: 10,
      tithiName: "Dashami",
      citySlug: "delhi",
    });
    assert.match(line, /Dussehra/);
  });

  it("does not name Dussehra on a random Dashami", () => {
    const line = tithiFestivalSentence({
      date: "2026-05-10",
      tithiIndex: 10,
      tithiName: "Dashami",
      citySlug: "delhi",
    });
    assert.equal(line, "");
  });
});
