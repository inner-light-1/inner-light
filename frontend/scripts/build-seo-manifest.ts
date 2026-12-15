// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Builds seo/seo-manifest.json — the frozen indexability / redirect / sitemap
 * snapshot. Run via `npm run seo:manifest`. check-seo-freeze.ts rebuilds this
 * in memory and diffs against the committed file.
 */

import fs from "node:fs";
import path from "node:path";

import robots from "@/app/robots";
import { GSC_IMPRESSION_PATHS } from "@/lib/seo/gscImpressionAllowlist";
import { shouldIndex } from "@/lib/seo/indexPolicy";
import {
  absoluteCanonicalUrl,
  CANONICAL_ORIGIN,
  normalizeCanonicalPath,
  resolveCanonicalPath,
} from "@/lib/seo/pageMetadata";
import { recoveryCanonicalPath } from "@/lib/seo/recoveryCore";
import { allSitemapPaths } from "@/lib/seo/sitePaths";

export type SeoManifestIndexable = {
  path: string;
  canonical: string;
  robots: "index, follow";
};

export type SeoManifestNoindex = {
  path: string;
  canonical: string;
};

export type SeoManifestRedirect = {
  source: string;
  destination: string;
  status: number;
};

export type SeoManifest = {
  version: 1;
  indexable: SeoManifestIndexable[];
  noindexSamples: SeoManifestNoindex[];
  redirects: SeoManifestRedirect[];
  robotsTxt: string;
  sitemap: string[];
};

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, "seo", "seo-manifest.json");
const REDIRECTS_PATH = path.join(ROOT, "public", "_redirects");
const GATEWAY_PATH = path.join(ROOT, "workers", "static-gateway", "src", "index.ts");

function compareStrings(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values)).sort(compareStrings);
}

/** Collect every path that might be indexable under recovery or full policy. */
function candidateIndexablePaths(): string[] {
  const fromSitemap = allSitemapPaths();
  const fromRecovery: string[] = [];
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { RECOVERY_CORE_PATHS } = require("@/lib/seo/recoveryCore") as {
      RECOVERY_CORE_PATHS: readonly string[];
    };
    fromRecovery.push(...RECOVERY_CORE_PATHS);
  } catch {
    /* ignore */
  }
  return uniqueSorted([...fromSitemap, ...fromRecovery, ...GSC_IMPRESSION_PATHS.map(normalizeCanonicalPath)]);
}

function renderRobotsTxt(): string {
  const doc = robots();
  const lines: string[] = [];
  const rules = Array.isArray(doc.rules) ? doc.rules : [doc.rules];
  for (const rule of rules) {
    if (!rule) continue;
    const agents = Array.isArray(rule.userAgent) ? rule.userAgent : [rule.userAgent ?? "*"];
    for (const ua of agents) {
      lines.push(`User-agent: ${ua}`);
    }
    const allow = rule.allow
      ? Array.isArray(rule.allow)
        ? rule.allow
        : [rule.allow]
      : [];
    const disallow = rule.disallow
      ? Array.isArray(rule.disallow)
        ? rule.disallow
        : [rule.disallow]
      : [];
    for (const a of allow) lines.push(`Allow: ${a}`);
    for (const d of disallow) lines.push(`Disallow: ${d}`);
    if (typeof rule.crawlDelay === "number") {
      lines.push(`Crawl-delay: ${rule.crawlDelay}`);
    }
    lines.push("");
  }
  const sitemaps = doc.sitemap
    ? Array.isArray(doc.sitemap)
      ? doc.sitemap
      : [doc.sitemap]
    : [];
  for (const sm of sitemaps) lines.push(`Sitemap: ${sm}`);
  return `${lines.join("\n").trimEnd()}\n`;
}

function parsePublicRedirects(): SeoManifestRedirect[] {
  if (!fs.existsSync(REDIRECTS_PATH)) return [];
  const out: SeoManifestRedirect[] = [];
  for (const raw of fs.readFileSync(REDIRECTS_PATH, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const parts = line.split(/\s+/);
    if (parts.length < 3) continue;
    const status = Number(parts[parts.length - 1]);
    if (![301, 302, 303, 307, 308].includes(status)) continue;
    const source = parts[0];
    const destination = parts.slice(1, -1).join(" ");
    out.push({ source, destination, status });
  }
  return out;
}

/** Gateway regex redirects documented in workers/static-gateway (dated slug + key leak). */
function parseGatewayRedirects(): SeoManifestRedirect[] {
  if (!fs.existsSync(GATEWAY_PATH)) return [];
  const src = fs.readFileSync(GATEWAY_PATH, "utf8");
  const out: SeoManifestRedirect[] = [];
  if (/DATED_SLUG|dated\[1]/.test(src)) {
    out.push({
      source: "/blog/:slug-:yyyy-:mm-:dd",
      destination: "/blog/:slug",
      status: 301,
    });
    out.push({
      source: "/guides/:slug-:yyyy-:mm-:dd",
      destination: "/guides/:slug",
      status: 301,
    });
  }
  if (/KEY_LEAK_TARGETS/.test(src)) {
    out.push({
      source: "/:path*::reactKey",
      destination: "/:path*",
      status: 301,
    });
  }
  return out;
}

function canonicalForPath(pagePath: string): string {
  const normalized = normalizeCanonicalPath(pagePath);
  if (shouldIndex(normalized)) {
    return absoluteCanonicalUrl(normalized);
  }
  const resolved = resolveCanonicalPath(normalized);
  const recovery = recoveryCanonicalPath(resolved.path);
  return absoluteCanonicalUrl(recovery);
}

export function buildSeoManifest(): SeoManifest {
  const indexable: SeoManifestIndexable[] = candidateIndexablePaths()
    .filter((p) => shouldIndex(p) && resolveCanonicalPath(p).path === normalizeCanonicalPath(p))
    .map((p) => ({
      path: normalizeCanonicalPath(p),
      canonical: absoluteCanonicalUrl(p),
      robots: "index, follow" as const,
    }))
    .sort((a, b) => compareStrings(a.path, b.path));

  const indexableSet = new Set(indexable.map((row) => row.path));

  const noindexSamples: SeoManifestNoindex[] = [...GSC_IMPRESSION_PATHS]
    .map((p) => normalizeCanonicalPath(p))
    .filter((p) => !shouldIndex(p))
    .map((p) => ({ path: p, canonical: canonicalForPath(p) }))
    .sort((a, b) => compareStrings(a.path, b.path));

  const redirects = [...parsePublicRedirects(), ...parseGatewayRedirects()].sort((a, b) => {
    const bySource = compareStrings(a.source, b.source);
    if (bySource !== 0) return bySource;
    return compareStrings(a.destination, b.destination);
  });

  const sitemap = uniqueSorted(
    allSitemapPaths().map((p) => absoluteCanonicalUrl(p)),
  ).filter((loc) => {
    const pagePath = normalizeCanonicalPath(loc);
    return indexableSet.has(pagePath);
  });

  // Prefer sitemap locs derived from allSitemapPaths; ensure every indexable is listed.
  for (const row of indexable) {
    if (!sitemap.includes(row.canonical)) sitemap.push(row.canonical);
  }
  sitemap.sort(compareStrings);

  return {
    version: 1,
    indexable,
    noindexSamples,
    redirects,
    robotsTxt: renderRobotsTxt(),
    sitemap,
  };
}

export function writeSeoManifest(manifest: SeoManifest = buildSeoManifest()): string {
  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  const body = `${JSON.stringify(manifest, null, 2)}\n`;
  fs.writeFileSync(MANIFEST_PATH, body, "utf8");
  return MANIFEST_PATH;
}

const isMain =
  typeof process !== "undefined" &&
  process.argv[1] &&
  /build-seo-manifest\.(ts|js|mjs|cjs)$/.test(process.argv[1].replace(/\\/g, "/"));

if (isMain) {
  // Ensure _redirects exists for redirect capture.
  const routing = path.join(ROOT, "scripts", "generate-static-routing.cjs");
  if (fs.existsSync(routing) && !fs.existsSync(REDIRECTS_PATH)) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require(routing);
  }
  const manifest = buildSeoManifest();
  const out = writeSeoManifest(manifest);
  console.log(
    `[seo-manifest] wrote ${out.replace(/\\/g, "/")} (${manifest.indexable.length} indexable, ${manifest.sitemap.length} sitemap locs)`,
  );
}
