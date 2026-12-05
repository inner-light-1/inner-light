// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

/**
 * Shared layout for /widgets and /widgets/* embeds.
 * Embed routes stay free of site header/ads; the showcase page adds its own chrome.
 * Footer / consent are suppressed on /widgets/* (not /widgets) via ConditionalSiteExtras.
 */
export default function WidgetsLayout({ children }: { children: ReactNode }) {
  return children;
}
