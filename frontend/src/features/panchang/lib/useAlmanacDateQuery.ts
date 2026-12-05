// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

import type { PanchangFormValue } from "@/features/panchang/components/PanchangForm";
import {
  cityAlmanacFormHref,
  parseAlmanacDateParam,
} from "@/features/panchang/lib/cityAlmanacDate";
import {
  browserSearchParams,
  dateParamFromSearch,
  softNavigate,
  useBrowserSearch,
} from "@/features/panchang/lib/useBrowserSearch";

function hubUrlHasPlaceParams(): boolean {
  const params = new URLSearchParams(window.location.search);
  const city = params.get("city")?.trim() ?? "";
  const country = params.get("country")?.trim() ?? "";
  return city.length > 0 && country.length > 0;
}

/**
 * Apply ?date= (and hub place params) into calculator state.
 * Uses the real browser query string — not Next useSearchParams.
 * useLayoutEffect so the civil date updates before paint when possible.
 */
export function useAlmanacDateQuery(
  kind: "panchang" | "choghadiya",
  citySlug: string | undefined,
  defaults: PanchangFormValue,
  today: string,
  apply: (next: PanchangFormValue) => void,
): void {
  const pathname = usePathname();
  const search = useBrowserSearch();
  const defaultsRef = useRef(defaults);
  const applyRef = useRef(apply);
  const lastKeyRef = useRef<string | null>(null);
  defaultsRef.current = defaults;
  applyRef.current = apply;

  const params = browserSearchParams(search);
  const dateRaw = params.get("date");
  const cityRaw = params.get("city");
  const countryRaw = params.get("country");

  useLayoutEffect(() => {
    if (!citySlug) {
      const key = `hub:${dateRaw ?? ""}:${cityRaw ?? ""}:${countryRaw ?? ""}`;
      if (lastKeyRef.current === key) return;
      if (dateRaw == null && cityRaw == null && countryRaw == null) {
        lastKeyRef.current = key;
        return;
      }
      lastKeyRef.current = key;

      const next = { ...defaultsRef.current };
      const parsed = dateParamFromSearch(search, parseAlmanacDateParam);
      if (parsed) next.date = parsed;
      if (cityRaw != null) next.city = cityRaw;
      if (countryRaw != null) next.country = countryRaw;
      applyRef.current(next);
      return;
    }

    const key = `city:${dateRaw ?? ""}`;
    if (lastKeyRef.current === key) return;
    lastKeyRef.current = key;

    const parsed = dateParamFromSearch(search, parseAlmanacDateParam);
    if (!parsed) {
      applyRef.current({ ...defaultsRef.current, date: today });
      return;
    }

    if (parsed === today) {
      softNavigate(pathname, "replace");
      applyRef.current({ ...defaultsRef.current, date: today });
      return;
    }

    const next = { ...defaultsRef.current, date: parsed };
    const href = cityAlmanacFormHref(kind, citySlug, next, today);
    const expected = `${pathname}?date=${parsed}`;
    if (href !== expected) {
      softNavigate(href, "replace");
    }
    applyRef.current(next);
  }, [cityRaw, citySlug, countryRaw, dateRaw, kind, pathname, search, today]);
}

/** Syncs ?date= into the calculator. */
export function AlmanacDateQuerySync({
  kind,
  citySlug,
  defaults,
  today,
  apply,
}: {
  kind: "panchang" | "choghadiya";
  citySlug: string | undefined;
  defaults: PanchangFormValue;
  today: string;
  apply: (next: PanchangFormValue) => void;
}) {
  useAlmanacDateQuery(kind, citySlug, defaults, today, apply);
  return null;
}

export { hubUrlHasPlaceParams };
