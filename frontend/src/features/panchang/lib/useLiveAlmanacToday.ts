// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect, useState } from "react";

import { resolveLiveAlmanacToday } from "@/features/panchang/lib/liveAlmanacToday";

/**
 * Hydration-safe current civil date for a city/hub timezone.
 *
 * Returns `buildToday` on SSR and initial client hydration so static HTML
 * never triggers React hydration mismatches (#418), then updates after mount
 * (and when the tab regains visibility) to the timezone's real current date.
 */
export function useLiveAlmanacToday(buildToday: string, timezone: string): string {
  const [live, setLive] = useState<{ timezone: string; date: string } | null>(null);

  useEffect(() => {
    const sync = () => {
      const next = resolveLiveAlmanacToday(timezone);
      setLive((prev) =>
        prev && prev.timezone === timezone && prev.date === next
          ? prev
          : { timezone, date: next },
      );
    };

    sync();

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        sync();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [timezone]);

  return live && live.timezone === timezone ? live.date : buildToday;
}
