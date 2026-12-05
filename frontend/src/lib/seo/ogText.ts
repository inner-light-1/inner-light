// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/** Max lengths for OG image query text (also enforced in /api/og). */
export const OG_TITLE_MAX = 70;
export const OG_SUBTITLE_MAX = 110;
/** Reject before sanitizing if the raw query is absurdly long (abuse). */
export const OG_RAW_MAX = 200;

/**
 * Letters, numbers, spaces, and a small punctuation set used in Inner Light
 * page titles. Everything else is stripped so /api/og cannot render arbitrary
 * scripts or phishing copy.
 */
// Latin letters/digits (incl. common accents) plus safe title punctuation.
const ALLOWED_CHAR =
  /[^A-Za-z0-9\u00C0-\u024F\u1E00-\u1EFF\s.,!?'"()\-/:;&+#%@]/g;

export type OgTextResult =
  | { ok: true; title: string; subtitle: string }
  | { ok: false; status: 400; message: string };

function collapseWhitespace(value: string): string {
  return value
    .replace(/\s+/g, " ")
    .replace(/\s+([.,!?])/g, "$1")
    .trim();
}

/** Strip tags/disallowed characters and cap length. */
export function sanitizeOgText(raw: string, maxLen: number): string {
  const withoutTags = raw.replace(/<[^>]*>/g, " ");
  const cleaned = collapseWhitespace(withoutTags.replace(ALLOWED_CHAR, ""));
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen).trim();
}

/**
 * Parse and harden title/subtitle query params for OG image routes.
 * Defaults apply when params are absent or empty after sanitizing.
 */
export function parseOgImageText(
  titleParam: string | null,
  subtitleParam: string | null,
  defaults: { title: string; subtitle: string } = {
    title: "Inner Light",
    subtitle: "Astrology & numerology reference",
  },
): OgTextResult {
  if (titleParam != null && titleParam.length > OG_RAW_MAX) {
    return { ok: false, status: 400, message: "title too long" };
  }
  if (subtitleParam != null && subtitleParam.length > OG_RAW_MAX) {
    return { ok: false, status: 400, message: "subtitle too long" };
  }

  const title =
    titleParam == null || !titleParam.trim()
      ? defaults.title
      : sanitizeOgText(titleParam, OG_TITLE_MAX) || defaults.title;
  const subtitle =
    subtitleParam == null || !subtitleParam.trim()
      ? defaults.subtitle
      : sanitizeOgText(subtitleParam, OG_SUBTITLE_MAX) || defaults.subtitle;

  return { ok: true, title, subtitle };
}

/** Cache headers for generated OG PNGs (query string is part of the URL). */
export const OG_CACHE_HEADERS = {
  "Cache-Control": "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=604800",
  "CDN-Cache-Control": "public, s-maxage=31536000, stale-while-revalidate=604800",
} as const;
