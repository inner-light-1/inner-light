import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import type { MetadataRoute } from "next";

import { LEGAL_LAST_UPDATED } from "@/features/legal/placeholders";
import { loadSkyEvents } from "@/features/sky/lib/skyEvents";
import { skyEventsCatalogMtimeIso } from "@/features/sky/lib/skyStationsCatalog";
import { CANONICAL_ORIGIN } from "@/lib/seo/pageMetadata";
import { todayUtcDate } from "@/features/sky/lib/today";

export const SITEMAP_BUCKET_IDS = [
  "core",
  "horoscope",
  "compatibility",
  "panchang",
  "learn",
  "blog",
] as const;

export type SitemapBucketId = (typeof SITEMAP_BUCKET_IDS)[number];

export function isSitemapBucketId(value: string): value is SitemapBucketId {
  return (SITEMAP_BUCKET_IDS as readonly string[]).includes(value);
}

/** Civil UTC midnight for daily-refresh pages (not a build stamp). */
export function utcDayLastmod(isoDate = todayUtcDate()): Date {
  return new Date(`${isoDate}T00:00:00.000Z`);
}

export function bucketForPath(path: string): SitemapBucketId {
  if (path === "/blog" || path.startsWith("/blog/")) return "blog";
  if (path === "/learn" || path.startsWith("/learn/")) return "learn";
  if (path === "/panchang" || path.startsWith("/panchang/")) return "panchang";
  if (path === "/astrology/compatibility" || path.startsWith("/astrology/compatibility/")) {
    return "compatibility";
  }
  if (
    path === "/astrology/horoscope" ||
    path.startsWith("/astrology/horoscope/") ||
    path.startsWith("/astrology/signs/")
  ) {
    return "horoscope";
  }
  return "core";
}

function blogUpdatedIso(slug: string): string | null {
  const dir = path.join(process.cwd(), "content", "blog");
  if (!fs.existsSync(dir)) return null;
  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith(".md") && !name.endsWith(".mdx")) continue;
    const raw = fs.readFileSync(path.join(dir, name), "utf8");
    const { data } = matter(raw);
    const fileSlug =
      typeof data.slug === "string" ? data.slug.trim() : name.replace(/\.mdx?$/, "");
    if (fileSlug !== slug) continue;
    const updated = data.updated ?? data.date ?? data.published;
    if (typeof updated === "string" && /^\d{4}-\d{2}-\d{2}$/.test(updated.trim())) {
      return updated.trim();
    }
  }
  return null;
}

const LEGAL_LASTMOD_PATHS = new Set([
  "/privacy-policy",
  "/terms-of-service",
  "/data-usage",
]);

const SKY_CATALOG_PATHS = new Set([
  "/astrology/moon-phase",
  "/astrology/retrogrades-today",
  "/astrology/2027-calendar",
  "/astrology/transit-calendar",
]);

const STATIC_PANCHANG_PATHS = new Set([
  "/panchang",
  "/panchang/cities",
  "/panchang/rahu-kaal",
  "/panchang/abhijit-muhurta",
  "/panchang/choghadiya",
  "/panchang/choghadiya/cities",
]);

/** Readings and city almanacs change with the civil day. Other URLs do not. */
export function isDailyContentPath(pagePath: string): boolean {
  if (pagePath === "/astrology/horoscope" || pagePath.startsWith("/astrology/horoscope/")) {
    return true;
  }
  if (!pagePath.startsWith("/panchang/") || STATIC_PANCHANG_PATHS.has(pagePath)) return false;
  const parts = pagePath.split("/").filter(Boolean);
  if (parts.length === 2) return true;
  return parts.length === 3 && parts[1] === "choghadiya" && parts[2] !== "cities";
}

function legalLastmod(): Date | undefined {
  const match = LEGAL_LAST_UPDATED.trim().match(/^(\d{1,2}) ([A-Za-z]+) (\d{4})$/);
  if (!match) return undefined;
  const day = Number(match[1]);
  const month = [
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
  ].indexOf(match[2].toLowerCase());
  const year = Number(match[3]);
  if (month < 0 || day < 1 || day > 31) return undefined;
  return new Date(Date.UTC(year, month, day));
}

function skyCatalogLastmod(): Date | undefined {
  const updated = loadSkyEvents().updated;
  if (typeof updated === "string" && /^\d{4}-\d{2}-\d{2}$/.test(updated)) {
    return utcDayLastmod(updated);
  }
  return undefined;
}

/**
 * Real content date only. Pages with no editorial or daily date omit lastmod
 * so a sitemap rebuild does not mark them as changed.
 */
export function lastModifiedForPath(pagePath: string): Date | undefined {
  const blogMatch = pagePath.match(/^\/blog\/([a-z0-9-]+)$/);
  if (blogMatch) {
    const updated = blogUpdatedIso(blogMatch[1]);
    return updated ? utcDayLastmod(updated) : undefined;
  }
  if (isDailyContentPath(pagePath)) return utcDayLastmod();
  if (LEGAL_LASTMOD_PATHS.has(pagePath)) return legalLastmod();
  if (pagePath === "/astrology/transit-calendar") {
    const updated = skyEventsCatalogMtimeIso();
    return updated ? utcDayLastmod(updated) : undefined;
  }
  if (SKY_CATALOG_PATHS.has(pagePath)) return skyCatalogLastmod();
  return undefined;
}

export function uniqueSitemapPaths(paths: readonly string[]): string[] {
  return Array.from(new Set(paths));
}

export function filterPathsForBucket(paths: readonly string[], id: SitemapBucketId): string[] {
  return uniqueSitemapPaths(paths).filter((path) => bucketForPath(path) === id);
}

export function sitemapEntriesForPaths(paths: readonly string[]): MetadataRoute.Sitemap {
  const seen = new Set<string>();
  const entries: MetadataRoute.Sitemap = [];
  for (const path of paths) {
    const lastModified = lastModifiedForPath(path);
    const url = `${CANONICAL_ORIGIN}${path === "/" ? "" : path}`;
    if (seen.has(url)) continue;
    seen.add(url);
    entries.push(lastModified ? { url, lastModified } : { url });
  }
  return entries;
}

export function sitemapIndexLocs(): string[] {
  return SITEMAP_BUCKET_IDS.map((id) => `${CANONICAL_ORIGIN}/sitemap/${id}.xml`);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function renderSitemapIndexXml(locs: string[], lastmod: Date = utcDayLastmod()): string {
  const stamp = lastmod.toISOString();
  const body = locs
    .map(
      (loc) => `  <sitemap>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${stamp}</lastmod>
  </sitemap>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</sitemapindex>
`;
}

export function renderUrlSetXml(entries: MetadataRoute.Sitemap): string {
  const body = entries
    .map((entry) => {
      const lastmod =
        entry.lastModified instanceof Date
          ? entry.lastModified.toISOString()
          : entry.lastModified
            ? new Date(entry.lastModified).toISOString()
            : undefined;
      return `  <url>
    <loc>${escapeXml(entry.url)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}
  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}
