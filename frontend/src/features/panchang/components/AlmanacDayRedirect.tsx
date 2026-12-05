// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect, useMemo } from "react";

import { getAlmanacCity } from "@/shared/config/cities";
import {
  cityAlmanacBasePath,
  cityAlmanacDate,
  cityAlmanacHref,
  dateForAlmanacDay,
  isAlmanacDaySegment,
} from "@/features/panchang/lib/cityAlmanacDate";

type Props = {
  kind: "panchang" | "choghadiya";
  citySlug: string;
  day: string;
};

/**
 * Static-export replacement for permanentRedirect on /today|/yesterday|/tomorrow.
 * The prerendered HTML is noindex with a canonical link to the undated city URL;
 * the browser then replaces the location (today omits ?date=).
 */
export function AlmanacDayRedirect({ kind, citySlug, day }: Props) {
  const target = useMemo(() => {
    const basePath = cityAlmanacBasePath(kind, citySlug);
    const city = getAlmanacCity(citySlug);
    if (!city || day === "today" || !isAlmanacDaySegment(day)) return basePath;
    const today = cityAlmanacDate(city);
    return cityAlmanacHref(basePath, dateForAlmanacDay(day, today), today);
  }, [kind, citySlug, day]);

  useEffect(() => {
    window.location.replace(target);
  }, [target]);

  const basePath = cityAlmanacBasePath(kind, citySlug);
  return (
    <main className="mx-auto max-w-xl px-4 py-16 text-center">
      <p>
        Redirecting to <a href={target}>{basePath}</a>…
      </p>
      <noscript>
        <p>
          <a href={basePath}>Continue to the {kind === "panchang" ? "panchang" : "choghadiya"} page</a>
        </p>
      </noscript>
    </main>
  );
}
