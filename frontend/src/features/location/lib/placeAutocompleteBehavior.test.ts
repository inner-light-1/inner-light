// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  decideTypedPlaceSubmit,
  shouldReopenSuggestions,
} from "@/features/location/lib/placeAutocompleteBehavior";

describe("shouldReopenSuggestions", () => {
  it("reopens when the input is focused and results are non-empty", () => {
    assert.equal(shouldReopenSuggestions(true, 3), true);
  });

  it("does not reopen when the input is not focused", () => {
    assert.equal(shouldReopenSuggestions(false, 3), false);
  });

  it("does not reopen when results are empty", () => {
    assert.equal(shouldReopenSuggestions(true, 0), false);
  });
});

describe("decideTypedPlaceSubmit", () => {
  it("keeps an already confirmed coordinate pick", () => {
    assert.deepEqual(
      decideTypedPlaceSubmit({
        hasCoords: true,
        hasCityAndCountry: true,
        suggestionCount: 2,
      }),
      { kind: "already-ready" },
    );
  });

  it("selects an exact match before the top suggestion", () => {
    assert.deepEqual(
      decideTypedPlaceSubmit({
        hasCoords: false,
        hasCityAndCountry: true,
        suggestionCount: 2,
        hasExactMatch: true,
      }),
      { kind: "select-exact" },
    );
  });

  it("selects the top suggestion when typed text has results and no coords", () => {
    assert.deepEqual(
      decideTypedPlaceSubmit({
        hasCoords: false,
        hasCityAndCountry: false,
        suggestionCount: 2,
      }),
      { kind: "select-top" },
    );
  });

  it("selects the top suggestion even when city and country were typed", () => {
    assert.deepEqual(
      decideTypedPlaceSubmit({
        hasCoords: false,
        hasCityAndCountry: true,
        suggestionCount: 1,
      }),
      { kind: "select-top" },
    );
  });

  it("asks for a suggestion when there are no results", () => {
    assert.deepEqual(
      decideTypedPlaceSubmit({
        hasCoords: false,
        hasCityAndCountry: true,
        suggestionCount: 0,
      }),
      { kind: "need-suggestion" },
    );
  });

  it("asks for a suggestion when place is incomplete and empty", () => {
    assert.deepEqual(
      decideTypedPlaceSubmit({
        hasCoords: false,
        hasCityAndCountry: false,
        suggestionCount: 0,
      }),
      { kind: "need-suggestion" },
    );
  });
});
