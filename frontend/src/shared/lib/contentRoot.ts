// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import path from "path";

/**
 * Root folder that holds `content/` and `data/` for the file-system loaders.
 *
 * Defaults to the frontend working directory (the sample content in this
 * repository). Set INNER_LIGHT_CONTENT_PATH to the root of the private content
 * package (the folder with content/, data/ and public/) to read production
 * content without copying it. Statically imported JSON, TypeScript prose
 * modules and public/ brand files are not affected by this variable; they are
 * overlaid by scripts/apply-private-content.mjs before a production build.
 */
export function getContentRoot(): string {
  const fromEnv = process.env.INNER_LIGHT_CONTENT_PATH?.trim();
  return fromEnv && fromEnv.length > 0 ? path.resolve(fromEnv) : process.cwd();
}
