// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Hide the shared header on widget embed routes. */
export function SiteHeaderGate({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  if (pathname.startsWith("/widgets/")) return null;
  return children;
}
