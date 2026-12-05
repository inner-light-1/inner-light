// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Git SHA baked into the HTML as <meta name="build"> so production can be
 * checked against origin/main without guessing CDN cache.
 *
 * Order: explicit NEXT_PUBLIC_BUILD_SHA (set by the deploy script / CI),
 * Cloudflare (CF_PAGES_COMMIT_SHA, WORKERS_CI_COMMIT_SHA, or the Worker
 * version-metadata id), then Vercel fallbacks. Local fallbacks stay short.
 */
function cloudflareVersionId(): string {
  const raw = process.env.CF_VERSION_METADATA?.trim();
  if (!raw) return "";
  // Either a bare id or the JSON binding value ({"id":"...","tag":"..."}).
  if (raw.startsWith("{")) {
    try {
      const parsed = JSON.parse(raw) as { id?: string; tag?: string };
      return parsed.tag?.trim() || parsed.id?.trim() || "";
    } catch {
      return "";
    }
  }
  return raw;
}

export function buildSha(): string {
  const raw =
    process.env.NEXT_PUBLIC_BUILD_SHA?.trim() ||
    process.env.CF_PAGES_COMMIT_SHA?.trim() ||
    process.env.WORKERS_CI_COMMIT_SHA?.trim() ||
    cloudflareVersionId() ||
    process.env.VERCEL_GIT_COMMIT_SHA?.trim() ||
    process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.trim() ||
    "";
  if (raw) return raw.slice(0, 7);
  return "dev";
}
