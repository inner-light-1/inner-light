// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { answerLeadFromReading, firstSentence } from "@/lib/horoscope/dateLabel";

describe("answerLeadFromReading", () => {
  it("ends on a full sentence and does not truncate mid-clause", () => {
    const lead = answerLeadFromReading(
      "A day for home and family",
      "That is the mood for routines around the house. Keep plans short so the Moon has room to settle.",
    );
    assert.match(lead, /\.$/);
    assert.doesNotMatch(lead, /\.\.\.|…/);
    assert.doesNotMatch(lead, /That is\.\.\.|That is…/);
    assert.ok(lead.includes("That is the mood for routines around the house."));
  });

  it("drops a repeated sentence so each idea appears once", () => {
    const headline = "A day for honest talks.";
    const paragraph = "A day for honest talks. Say the hard thing once, then stop.";
    const lead = answerLeadFromReading(headline, paragraph);
    assert.equal(lead, "A day for honest talks. Say the hard thing once, then stop.");
    assert.equal(lead.split("A day for honest talks").length - 1, 1);
  });

  it("firstSentence still returns one clause", () => {
    assert.equal(firstSentence("One. Two."), "One.");
  });
});
