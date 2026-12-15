// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * SEO freeze guard. Rebuilds the SEO manifest in memory and diffs it against
 * the committed seo/seo-manifest.json. Intentional changes require updating
 * the manifest AND adding a dated entry to docs/SEO-CHANGELOG.md.
 *
 * Hard-fails on structural violations even when the manifest matches.
 */

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { GSC_IMPRESSION_PATHS } from "@/lib/seo/gscImpressionAllowlist";
import { shouldIndex } from "@/lib/seo/indexPolicy";
import { normalizeCanonicalPath, resolveCanonicalPath } from "@/lib/seo/pageMetadata";
import { getAlmanacCity } from "@/shared/config/cities";

import {
  buildSeoManifest,
  type SeoManifest,
  type SeoManifestRedirect,
} from "./build-seo-manifest";

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, "seo", "seo-manifest.json");
const CHANGELOG_PATH = path.join(ROOT, "docs", "SEO-CHANGELOG.md");

const ALLOWED_STAR_DISALLOWS = new Set(["/api/"]);
const ALLOWED_SCRAPER_DISALLOWS = new Set([
  "/api/",
  "/*?*date=",
  "/*?*city=",
  "/*?*latitude=",
]);

const PANCHANG_HUBS = new Set(["cities", "rahu-kaal", "abhijit-muhurta", "choghadiya"]);

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

function stableStringify(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function loadCommittedManifest(): SeoManifest | null {
  if (!fs.existsSync(MANIFEST_PATH)) return null;
  return JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8")) as SeoManifest;
}

function changelogHasTodayEntry(): boolean {
  if (!fs.existsSync(CHANGELOG_PATH)) return false;
  const text = fs.readFileSync(CHANGELOG_PATH, "utf8");
  return text.includes(todayUtc());
}

function absoluteSelf(pagePath: string): string {
  const p = normalizeCanonicalPath(pagePath);
  return p === "/" ? "https://inner-light.live" : `https://inner-light.live${p}`;
}

function pathFromCanonical(canonical: string): string {
  return normalizeCanonicalPath(canonical);
}

function stripTrailingSlashVariant(source: string): string {
  if (source.length > 1 && source.endsWith("/")) return source.slice(0, -1);
  return source;
}

function redirectDestinationPath(destination: string): string | null {
  if (/^https?:\/\//i.test(destination)) {
    try {
      const u = new URL(destination);
      if (!/inner-light\.live$/i.test(u.hostname)) return null;
      return normalizeCanonicalPath(u.pathname);
    } catch {
      return null;
    }
  }
  const bare = destination.split("?")[0].split("#")[0];
  if (bare.includes(":")) return null;
  return normalizeCanonicalPath(bare);
}

function isRedirectSource(rules: SeoManifestRedirect[], dest: string): boolean {
  return rules.some(
    (r) => normalizeCanonicalPath(stripTrailingSlashVariant(r.source)) === dest,
  );
}

function disallowLinesForAgent(robotsTxt: string, agent: string): string[] {
  const lines = robotsTxt.split(/\r?\n/);
  const out: string[] = [];
  let active = false;
  for (const line of lines) {
    const ua = line.match(/^User-agent:\s*(.+)\s*$/i);
    if (ua) {
      active = ua[1].trim() === agent;
      continue;
    }
    if (/^Sitemap:/i.test(line) || line.trim() === "") {
      active = false;
      continue;
    }
    if (!active) continue;
    const dis = line.match(/^Disallow:\s*(.*)\s*$/i);
    if (dis) {
      const value = dis[1].trim();
      if (value) out.push(value);
    }
  }
  return out;
}

function manifestDirtyVsHead(): boolean {
  try {
    // package.json lives in frontend/; git root is the monorepo.
    const out = execSync(
      "git status --porcelain -- frontend/seo/seo-manifest.json frontend/docs/SEO-CHANGELOG.md seo/seo-manifest.json docs/SEO-CHANGELOG.md",
      { cwd: ROOT, encoding: "utf8" },
    );
    return /seo-manifest\.json|SEO-CHANGELOG\.md/.test(out);
  } catch {
    return false;
  }
}

function collectFailures(live: SeoManifest): string[] {
  const failures: string[] = [];
  const indexablePaths = new Set(live.indexable.map((row) => row.path));

  for (const loc of live.sitemap) {
    const p = pathFromCanonical(loc);
    if (!indexablePaths.has(p)) {
      failures.push(`sitemap loc not indexable: ${loc}`);
    }
  }

  for (const row of live.indexable) {
    if (row.canonical !== absoluteSelf(row.path)) {
      failures.push(`indexable canonical not self: ${row.path} -> ${row.canonical}`);
    }
    const resolved = resolveCanonicalPath(row.path);
    if (resolved.path !== row.path) {
      failures.push(`indexable path resolves away from self: ${row.path} -> ${resolved.path}`);
    }
    if (!shouldIndex(row.path)) {
      failures.push(`manifest indexable but shouldIndex false: ${row.path}`);
    }
  }

  for (const rule of live.redirects) {
    const dest = redirectDestinationPath(rule.destination);
    if (!dest) continue;
    if (isRedirectSource(live.redirects, dest)) {
      failures.push(`redirect chain: ${rule.source} -> ${rule.destination}`);
    }
    if (/\/(yesterday|tomorrow|today)$/.test(dest)) {
      failures.push(`redirect target is day-variant: ${rule.source} -> ${dest}`);
    }
  }

  for (const gscPath of GSC_IMPRESSION_PATHS) {
    const p = normalizeCanonicalPath(gscPath);
    const cityMatch = p.match(
      /^\/panchang\/(?:choghadiya\/)?([a-z0-9-]+)(?:\/(yesterday|tomorrow|today))?$/,
    );
    if (!cityMatch) continue;
    const slug = cityMatch[1];
    if (PANCHANG_HUBS.has(slug)) continue;
    if (!getAlmanacCity(slug)) {
      failures.push(`GSC path city is unknown (would 404): ${p}`);
    }
  }

  for (const d of disallowLinesForAgent(live.robotsTxt, "*")) {
    if (!ALLOWED_STAR_DISALLOWS.has(d)) {
      failures.push(`robots.txt Disallow for * not allowed: ${d}`);
    }
  }
  for (const bot of ["AhrefsBot", "SemrushBot", "DotBot"]) {
    for (const d of disallowLinesForAgent(live.robotsTxt, bot)) {
      if (!ALLOWED_SCRAPER_DISALLOWS.has(d)) {
        failures.push(`robots.txt Disallow for ${bot} not allowed: ${d}`);
      }
    }
  }

  return failures;
}

function main(): void {
  // Ensure _redirects exists so redirect capture is complete.
  const redirectsPath = path.join(ROOT, "public", "_redirects");
  if (!fs.existsSync(redirectsPath)) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require(path.join(ROOT, "scripts", "generate-static-routing.cjs"));
  }

  const live = buildSeoManifest();
  const committed = loadCommittedManifest();

  if (!committed) {
    console.error(
      "check-seo-freeze: seo/seo-manifest.json is missing. Run `npm run seo:manifest` and add docs/SEO-CHANGELOG.md.",
    );
    process.exit(1);
  }

  const liveJson = stableStringify(live);
  const committedJson = stableStringify(committed);

  if (liveJson !== committedJson) {
    console.error("check-seo-freeze: seo/seo-manifest.json is out of date vs shouldIndex/routing.");
    console.error(
      "Run `npm run seo:manifest`, then add a dated entry to docs/SEO-CHANGELOG.md naming changed paths and the reason.",
    );
    const livePaths = new Set(live.indexable.map((r) => r.path));
    const committedPaths = new Set(committed.indexable.map((r) => r.path));
    for (const p of livePaths) {
      if (!committedPaths.has(p)) console.error(`  + ${p}`);
    }
    for (const p of committedPaths) {
      if (!livePaths.has(p)) console.error(`  - ${p}`);
    }
    process.exit(1);
  }

  if (manifestDirtyVsHead() && !changelogHasTodayEntry()) {
    console.error(
      "check-seo-freeze: seo-manifest.json or SEO policy changed without a docs/SEO-CHANGELOG.md entry dated " +
        todayUtc() +
        ".",
    );
    process.exit(1);
  }

  const structural = collectFailures(live);
  if (structural.length > 0) {
    console.error("check-seo-freeze: structural failures:");
    for (const line of structural.slice(0, 50)) console.error(`  ${line}`);
    if (structural.length > 50) console.error(`  … and ${structural.length - 50} more`);
    process.exit(1);
  }

  console.log(
    `check-seo-freeze: ok (${live.indexable.length} indexable, ${live.sitemap.length} sitemap locs, ${live.redirects.length} redirects)`,
  );
}

const isMain =
  typeof process !== "undefined" &&
  process.argv[1] &&
  /check-seo-freeze\.(ts|js|mjs|cjs)$/.test(process.argv[1].replace(/\\/g, "/"));

if (isMain) {
  try {
    main();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
