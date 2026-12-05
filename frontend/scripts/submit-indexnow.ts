// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * One-off / scheduled: submit every production sitemap URL to IndexNow (Bing / Yandex).
 * Google is not an IndexNow partner — this does not notify Google.
 *
 *   INDEXNOW_KEY=… npm run submit:indexnow
 *
 * Loads INDEXNOW_KEY from the environment or .env.local. Fetches the live
 * sitemap index (/sitemap.xml) and child urlsets so this CLI never imports
 * App Router / server-only modules. Full-site pass is for launch or rare
 * bulk refresh; ongoing calls should use submitUrls with only new/changed URLs
 * (or rely on /api/internal/revalidate). Schedule this script if you want a
 * daily safety net — there is no in-app cron.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { indexNowKeyFromEnv, submitUrls } from "@/lib/indexnow";

const PRODUCTION_ORIGIN = "https://inner-light.live";
const SITEMAP_URL = `${PRODUCTION_ORIGIN}/sitemap.xml`;

function loadEnvLocal(): void {
  try {
    const text = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (!match) continue;
      const [, name, raw] = match;
      if (process.env[name] !== undefined) continue;
      process.env[name] = raw.replace(/^["']|["']$/g, "").trim();
    }
  } catch {
    // .env.local optional when INDEXNOW_KEY is already in the environment
  }
}

/** Collect <loc> values from a sitemap or sitemap-index document. */
function locsFromXml(xml: string): string[] {
  const locs: string[] = [];
  const re = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(xml)) !== null) {
    locs.push(match[1].trim());
  }
  return locs;
}

/**
 * Load absolute https URLs from the production sitemap.
 * Follows one level of sitemap index if present.
 */
async function absoluteSitemapUrls(): Promise<string[]> {
  const rootXml = await fetch(SITEMAP_URL).then(async (response) => {
    if (!response.ok) {
      throw new Error(`Failed to fetch ${SITEMAP_URL}: HTTP ${response.status}`);
    }
    return response.text();
  });

  const rootLocs = locsFromXml(rootXml);
  if (rootLocs.length === 0) {
    throw new Error(`No <loc> entries in ${SITEMAP_URL}`);
  }

  const childSitemaps = rootLocs.filter((url) => /sitemap.*\.xml$/i.test(url));
  const pageUrls = rootLocs.filter((url) => !/sitemap.*\.xml$/i.test(url));

  if (childSitemaps.length === 0) {
    return rootLocs;
  }

  const nested: string[] = [...pageUrls];
  for (const childUrl of childSitemaps) {
    const childXml = await fetch(childUrl).then(async (response) => {
      if (!response.ok) {
        throw new Error(`Failed to fetch ${childUrl}: HTTP ${response.status}`);
      }
      return response.text();
    });
    nested.push(...locsFromXml(childXml));
  }
  return Array.from(new Set(nested));
}

async function main(): Promise<void> {
  loadEnvLocal();
  const key = indexNowKeyFromEnv();
  const urls = await absoluteSitemapUrls();
  console.info(`[indexnow] submitting ${urls.length} sitemap URLs to ${PRODUCTION_ORIGIN}`);
  const results = await submitUrls(urls, { key });
  for (const row of results) {
    console.info(
      `[indexnow] batch HTTP ${row.status} — ${row.reason} (${row.urlCount} URL${row.urlCount === 1 ? "" : "s"})`,
    );
  }
  const failed = results.filter((row) => row.status !== 200 && row.status !== 202);
  if (failed.length) {
    console.error(`[indexnow] ${failed.length} batch(es) failed`);
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
