// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/** Minimal local typings so root `tsc` / `next build` need no @cloudflare/workers-types. */
export interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  ASSETS: AssetsBinding;
  /** Wrangler secret: newsletter signup. */
  BUTTONDOWN_API_KEY?: string;
  /** Wrangler secret: n8n / internal automation (`x-internal-key`). */
  INTERNAL_API_KEY?: string;
  /** Public calc API origin for social-feed sky snapshots. */
  INNER_LIGHT_API_BASE_URL?: string;
  /** Site origin (also set via wrangler vars). */
  NEXT_PUBLIC_SITE_URL?: string;
}
