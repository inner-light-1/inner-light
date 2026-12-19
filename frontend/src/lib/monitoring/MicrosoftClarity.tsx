// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect } from "react";

const clarityProjectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim();

/**
 * Starts Microsoft Clarity in the browser when a public project ID is set.
 * Renders nothing. A missing or blank NEXT_PUBLIC_CLARITY_PROJECT_ID skips init.
 */
export function MicrosoftClarity() {
  useEffect(() => {
    if (!clarityProjectId) return undefined;

    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      void import("@microsoft/clarity").then(({ default: Clarity }) => {
        if (!cancelled) Clarity.init(clarityProjectId);
      });
    };

    const idle = window.requestIdleCallback?.(start, { timeout: 3500 });
    const timer = idle == null ? window.setTimeout(start, 1800) : null;

    return () => {
      cancelled = true;
      if (idle != null) window.cancelIdleCallback?.(idle);
      if (timer != null) window.clearTimeout(timer);
    };
  }, []);

  return null;
}
