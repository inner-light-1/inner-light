import type { Metadata } from "next";

import { site } from "@/shared/config/site";

import { shouldIndex } from "@/lib/seo/indexPolicy";
import { clampMetaDescription, clampMetaTitle } from "@/lib/seo/metaLength";
import { pageUrl } from "@/lib/seo/jsonld";
import { ogImageUrl, ogPortraitUrl } from "@/lib/seo/ogUrls";
import { recoveryCanonicalPath } from "@/lib/seo/recoveryCore";

export { ogImageUrl, ogPortraitUrl } from "@/lib/seo/ogUrls";

/** Production origin for public canonicals (sitemap / Search Console). */
export const CANONICAL_ORIGIN = "https://inner-light.live";

/** Primary Open Graph locale. en_IN stays an alternate on every page. */
export const OG_LOCALE = "en_US";
export const OG_LOCALE_ALTERNATE = ["en_IN"] as const;

type PageMetadataInput = {
  title: NonNullable<Metadata["title"]>;
  description: string;
  /**
   * Path or absolute URL for this page. Normalized to a self-referencing
   * absolute https://inner-light.live canonical (no trailing slash, no query).
   * Yesterday/tomorrow paths are rewritten to the today URL and forced noindex.
   * Noindexed paths outside the recovery core use recoveryCanonicalParent instead.
   */
  canonical: string;
  ogType?: "website" | "article";
  /**
   * Keep the page live and crawlable for links, but out of the index.
   * Defaults from shouldIndex(canonical path) when omitted.
   */
  noindex?: boolean;
  /**
   * Also emit a 1000x1500 portrait OG image (Pinterest / tall social).
   * Landscape 1200x630 remains first for Facebook and Twitter.
   */
  includePortraitOg?: boolean;
};

function displayTitle(title: NonNullable<Metadata["title"]>): string {
  if (typeof title === "string") return `${title} · ${site.name}`;
  if (typeof title === "object" && "absolute" in title && typeof title.absolute === "string") {
    return title.absolute;
  }
  if (typeof title === "object" && "default" in title && typeof title.default === "string") {
    return title.default;
  }
  return site.name;
}

function titleForOg(title: NonNullable<Metadata["title"]>): string {
  if (typeof title === "string") return title;
  if (typeof title === "object" && "absolute" in title && typeof title.absolute === "string") {
    return title.absolute;
  }
  if (typeof title === "object" && "default" in title && typeof title.default === "string") {
    return title.default;
  }
  return site.name;
}

/**
 * Path only: strip origin, query, hash, and trailing slash (except `/`).
 */
export function normalizeCanonicalPath(input: string): string {
  let raw = (input || "/").trim();
  try {
    if (/^https?:\/\//i.test(raw)) {
      const u = new URL(raw);
      raw = u.pathname || "/";
    }
  } catch {
    // keep as-is
  }
  const bare = raw.split("?")[0].split("#")[0] || "/";
  if (bare.length > 1 && bare.endsWith("/")) return bare.slice(0, -1);
  return bare || "/";
}

/**
 * Yesterday / tomorrow → today path for the canonical URL.
 * Almanac and horoscope day variants force noindex with canonical → today.
 */
export function resolveCanonicalPath(input: string): {
  path: string;
  forceNoindex: boolean;
} {
  const path = normalizeCanonicalPath(input);

  const almanac = path.match(
    /^(\/panchang(?:\/choghadiya)?\/[a-z0-9-]+)\/(yesterday|tomorrow|today)$/,
  );
  if (almanac) {
    // yesterday/tomorrow/today → undated city today URL; always noindex the variant.
    return { path: almanac[1], forceNoindex: true };
  }

  const horo = path.match(/^(\/astrology\/horoscope\/[a-z]+)\/(yesterday|tomorrow)$/);
  if (horo) {
    return { path: horo[1], forceNoindex: true };
  }

  return { path, forceNoindex: false };
}

/** True when the page's public canonical is itself (eligible for sitemap listing). */
export function isSelfCanonicalPath(pagePath: string): boolean {
  const normalized = normalizeCanonicalPath(pagePath);
  return resolveCanonicalPath(normalized).path === normalized;
}

/** Absolute canonical on the live origin (never localhost / never trailing slash). */
export function absoluteCanonicalUrl(pathOrUrl: string): string {
  const { path } = resolveCanonicalPath(pathOrUrl);
  if (path === "/") return CANONICAL_ORIGIN;
  return `${CANONICAL_ORIGIN}${path}`;
}

/** Title, description, canonical, and Open Graph / Twitter tags for a page. */
export function pageMetadata(input: PageMetadataInput): Metadata {
  const title = clampMetaTitle(input.title);
  const description = clampMetaDescription(input.description);
  const ogTitle = displayTitle(title);
  const shortTitle = titleForOg(title);
  const resolved = resolveCanonicalPath(input.canonical);
  // Explicit noindex wins (day pages pass shouldIndex on the day URL).
  // Otherwise forceNoindex (horoscope day variants) or shouldIndex(canonical path).
  const noindex =
    input.noindex === true ||
    resolved.forceNoindex ||
    (input.noindex !== false && !shouldIndex(resolved.path));
  // Recovery core mode: a noindexed non-core page points its canonical at the
  // core parent hub (e.g. /panchang/agra → /panchang) instead of itself.
  const canonicalPath = noindex ? recoveryCanonicalPath(resolved.path) : resolved.path;
  // Public canonical always uses the live https origin so local/preview builds
  // do not emit localhost (or http) link[rel=canonical].
  const url = absoluteCanonicalUrl(canonicalPath);
  // OG url may still track the configured site.url for local previews.
  const ogUrl = pageUrl(canonicalPath);
  const landscapeImage = {
    url: ogImageUrl(shortTitle, description.slice(0, 120)),
    width: 1200,
    height: 630,
    alt: ogTitle,
  };
  const portraitImage = input.includePortraitOg
    ? {
        url: ogPortraitUrl(shortTitle, description.slice(0, 120)),
        width: 1000,
        height: 1500,
        alt: ogTitle,
      }
    : null;
  const images = portraitImage ? [landscapeImage, portraitImage] : [landscapeImage];
  return {
    title,
    description,
    // Absolute self-referencing canonical on https://inner-light.live.
    alternates: { canonical: url },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: ogTitle,
      description,
      url: ogUrl,
      type: input.ogType ?? "website",
      siteName: site.name,
      locale: OG_LOCALE,
      alternateLocale: [...OG_LOCALE_ALTERNATE],
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [landscapeImage.url],
    },
  };
}
