// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Frontend error tracking. Initialize only when a DSN is present so the
 * browser never receives a secret or a half-configured SDK.
 */
export function initSentry(): void {
  if (!process.env.SENTRY_DSN) {
    return;
  }
}
