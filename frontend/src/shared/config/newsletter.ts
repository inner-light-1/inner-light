// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Newsletter subscribe target. Client POSTs JSON `{ email }` here.
 *
 * Defaults to same-origin `/api/newsletter` (Buttondown via server route).
 * Override with NEXT_PUBLIC_NEWSLETTER_ENDPOINT when using another provider.
 *
 * Subscribe returns 503 until BUTTONDOWN_API_KEY is set on the server (Vercel).
 */
export const NEWSLETTER_ENDPOINT =
  process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT?.trim() || "/api/newsletter";
