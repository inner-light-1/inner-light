// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_JURISDICTION,
  LEGAL_OPERATOR_NAME,
  findLegalPlaceholders,
} from "@/features/legal/placeholders";
import { PRIVACY_INTRO, PRIVACY_SECTIONS } from "@/features/legal/privacy";
import { TERMS_INTRO, TERMS_SECTIONS } from "@/features/legal/terms";

describe("legal placeholders", () => {
  it("ships privacy and terms without bracket placeholders", () => {
    const corpus = [
      PRIVACY_INTRO,
      ...PRIVACY_SECTIONS.flatMap((s) => [s.heading, ...s.paragraphs]),
      TERMS_INTRO,
      ...TERMS_SECTIONS.flatMap((s) => [s.heading, ...s.paragraphs]),
    ].join("\n");
    assert.deepEqual(findLegalPlaceholders(corpus), []);
  });

  it("includes the filled operator, email, and jurisdiction values", () => {
    assert.match(TERMS_INTRO, new RegExp(LEGAL_OPERATOR_NAME));
    assert.match(
      PRIVACY_SECTIONS.flatMap((s) => s.paragraphs).join("\n"),
      new RegExp(LEGAL_CONTACT_EMAIL.replace(".", "\\.")),
    );
    assert.match(
      TERMS_SECTIONS.flatMap((s) => s.paragraphs).join("\n"),
      new RegExp(LEGAL_JURISDICTION),
    );
  });

  it("detects leftover placeholder tokens", () => {
    assert.deepEqual(findLegalPlaceholders("Hello [OPERATOR NAME]"), ["[OPERATOR NAME]"]);
  });
});
