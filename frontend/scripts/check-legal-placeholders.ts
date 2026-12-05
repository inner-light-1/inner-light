// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Fails the build if privacy/terms/data-usage still contain bracket placeholders.
 * Importing the content modules also runs assertNoLegalPlaceholders at load.
 */
import "@/features/legal/privacy";
import "@/features/legal/terms";
import "@/features/legal/dataUsage";
import { findLegalPlaceholders } from "@/features/legal/placeholders";
import { PRIVACY_SECTIONS, PRIVACY_INTRO, PRIVACY_LAST_UPDATED } from "@/features/legal/privacy";
import { TERMS_SECTIONS, TERMS_INTRO, TERMS_LAST_UPDATED } from "@/features/legal/terms";
import {
  DATA_USAGE_SECTIONS,
  DATA_USAGE_INTRO,
  DATA_USAGE_LAST_UPDATED,
} from "@/features/legal/dataUsage";

const corpus = [
  PRIVACY_INTRO,
  PRIVACY_LAST_UPDATED,
  ...PRIVACY_SECTIONS.flatMap((s) => [s.heading, ...s.paragraphs]),
  TERMS_INTRO,
  TERMS_LAST_UPDATED,
  ...TERMS_SECTIONS.flatMap((s) => [s.heading, ...s.paragraphs]),
  DATA_USAGE_INTRO,
  DATA_USAGE_LAST_UPDATED,
  ...DATA_USAGE_SECTIONS.flatMap((s) => [s.heading, ...s.paragraphs]),
].join("\n");

const leftover = findLegalPlaceholders(corpus);
if (leftover.length > 0) {
  console.error(
    `Legal pages still contain unfilled placeholders: ${leftover.join(", ")}. ` +
      "Fill them in src/features/legal before shipping.",
  );
  process.exit(1);
}

console.log("Legal pages: no unfilled placeholders.");
