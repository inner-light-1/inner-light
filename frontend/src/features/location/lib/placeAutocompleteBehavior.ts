// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Pure helpers for PlaceAutocomplete open/submit behavior (unit-tested).
 */

export function shouldReopenSuggestions(
  inputIsFocused: boolean,
  resultCount: number,
): boolean {
  return inputIsFocused && resultCount > 0;
}

export type TypedPlaceSubmitDecision =
  | { kind: "already-ready" }
  | { kind: "select-exact" }
  | { kind: "select-top" }
  | { kind: "need-suggestion" };

/**
 * Visitor submitted typed text without a confirmed coordinate pick.
 * Prefer an exact list match, then the top live result; otherwise ask them
 * to choose from the list (never accept a bare typed city/country).
 */
export function decideTypedPlaceSubmit(options: {
  hasCoords: boolean;
  hasCityAndCountry: boolean;
  suggestionCount: number;
  hasExactMatch?: boolean;
}): TypedPlaceSubmitDecision {
  if (options.hasCoords) return { kind: "already-ready" };
  if (options.hasExactMatch) return { kind: "select-exact" };
  if (options.suggestionCount > 0) return { kind: "select-top" };
  return { kind: "need-suggestion" };
}
