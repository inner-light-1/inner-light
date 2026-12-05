// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Values that must appear in published legal copy. Leave a token like
 * `[OPERATOR NAME]` in the markdown drafts only; the TypeScript sources
 * below must use these filled values.
 */
export const LEGAL_OPERATOR_NAME = "Inner Light";
export const LEGAL_CONTACT_EMAIL = "privacy@inner-light.live";
/** Single governing-law jurisdiction for the Terms of Service. */
export const LEGAL_JURISDICTION = "India";
export const LEGAL_LAST_UPDATED = "28 September 2026";

/** Bracket tokens that must never appear in shipped legal page text. */
export const LEGAL_PLACEHOLDER_PATTERN = /\[[A-Z][A-Z0-9 _/-]*\]/g;

export function findLegalPlaceholders(text: string): string[] {
  const matches = text.match(LEGAL_PLACEHOLDER_PATTERN) ?? [];
  return Array.from(new Set(matches));
}

/** Throws if any `[PLACEHOLDER]` tokens remain — called at module load and in tests/build. */
export function assertNoLegalPlaceholders(label: string, text: string): void {
  const found = findLegalPlaceholders(text);
  if (found.length > 0) {
    throw new Error(
      `Legal page "${label}" still contains unfilled placeholders: ${found.join(", ")}. ` +
        `Fill them in src/features/legal before shipping.`,
    );
  }
}
