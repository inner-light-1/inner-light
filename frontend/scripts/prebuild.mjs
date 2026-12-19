#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Prebuild pipeline. Content-quality checks (uniqueness, coverage, word floors,
 * blog engine tables) only make sense against the production content package,
 * so they are skipped in sample-content mode:
 *   - INNER_LIGHT_SAMPLE_CONTENT=1, or
 *   - a `.sample-content` marker file in the frontend root (shipped in the
 *     public repository; scripts/apply-private-content.mjs removes it).
 * INNER_LIGHT_SAMPLE_CONTENT=0 forces every check even when the marker exists.
 * Routing generation, legal placeholder checks, blog frontmatter and SEO file
 * generation always run.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const envFlag = process.env.INNER_LIGHT_SAMPLE_CONTENT?.trim();
const sampleMode =
  envFlag === "1" || (envFlag !== "0" && fs.existsSync(path.join(root, ".sample-content")));

const TSX = "npx --yes tsx@4";

const always = [
  "node scripts/generate-static-routing.cjs",
  `${TSX} scripts/check-legal-placeholders.ts`,
  `${TSX} scripts/check-blog-frontmatter.ts`,
  `${TSX} scripts/check-horoscope-bank.ts`,
  `${TSX} scripts/check-seo-freeze.ts`,
];

const productionContentOnly = [
  `${TSX} scripts/check-festival-dates.ts`,
  `${TSX} scripts/check-blog-engine-tables.ts`,
  `${TSX} scripts/check-indexable.ts`,
  `${TSX} scripts/check-city-depth-uniqueness.ts`,
  `${TSX} scripts/check-sky-events-coverage.ts`,
];

const last = [`${TSX} scripts/generate-seo-files.ts`];

function run(command) {
  console.log(`\n> ${command}`);
  const result = spawnSync(command, { stdio: "inherit", shell: true, cwd: root });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

if (sampleMode) {
  console.log(
    "[prebuild] sample-content mode: skipping production content checks " +
      "(festival dates, blog engine tables, indexable, city-depth uniqueness, sky coverage).",
  );
}

for (const command of [...always, ...(sampleMode ? [] : productionContentOnly), ...last]) {
  run(command);
}
