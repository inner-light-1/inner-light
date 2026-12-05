// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Thin terracotta progress bar under the header while a PendingNavLink navigation runs.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(false);
  }, [pathname]);

  useEffect(() => {
    function onPending() {
      setActive(true);
    }
    window.addEventListener("il:nav-pending", onPending);
    return () => window.removeEventListener("il:nav-pending", onPending);
  }, []);

  if (!active) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 overflow-hidden bg-primary/15"
      role="progressbar"
      aria-label="Page loading"
    >
      <div className="h-full w-1/3 animate-[nav-progress_0.9s_ease-in-out_infinite] bg-primary motion-reduce:animate-none motion-reduce:w-full" />
    </div>
  );
}
