// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import type { PanchangQuery, PanchangResult } from "@/shared/api/types";
import { ApiError } from "@/shared/api/types";

import { PageAd } from "@/shared/components/PageAd";

import { PanchangErrorCard } from "@/features/panchang/components/PanchangErrorCard";
import { PanchangForm, type PanchangFormValue } from "@/features/panchang/components/PanchangForm";
import { PanchangLoadingSkeleton } from "@/features/panchang/components/PanchangLoadingSkeleton";
import { PanchangResults } from "@/features/panchang/components/PanchangResults";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { NewsletterBox } from "@/features/marketing/components/NewsletterBox";
import { resolveVisitorPlace } from "@/features/location/lib/visitorPlace";
import { usePanchang } from "@/features/panchang/hooks/usePanchang";
import { loadAlmanac } from "@/features/panchang/lib/almanacClientData";
import { cityAlmanacFormHref, pairedAlmanacHref } from "@/features/panchang/lib/cityAlmanacDate";
import { resolveAlmanacTimezone } from "@/features/panchang/lib/liveAlmanacToday";
import {
  AlmanacDateQuerySync,
  hubUrlHasPlaceParams,
  type AlmanacDateApplyOptions,
} from "@/features/panchang/lib/useAlmanacDateQuery";
import { useLiveAlmanacToday } from "@/features/panchang/lib/useLiveAlmanacToday";
import { softNavigate } from "@/features/panchang/lib/useBrowserSearch";
import { shiftIsoDate } from "@/features/panchang/lib/civilTime";

function cloneForm(form: PanchangFormValue): PanchangFormValue {
  return { ...form };
}

function toPanchangQuery(form: PanchangFormValue): PanchangQuery | null {
  if (!form.date) return null;
  if (form.latitude != null && form.longitude != null) {
    return { date: form.date, latitude: form.latitude, longitude: form.longitude };
  }
  if (form.city.trim() && form.country.trim()) {
    return { date: form.date, city: form.city.trim(), country: form.country.trim() };
  }
  return null;
}

function writeSearchParams(form: PanchangFormValue): URLSearchParams {
  const params = new URLSearchParams();
  if (form.date) params.set("date", form.date);
  if (form.city) params.set("city", form.city);
  if (form.country) params.set("country", form.country);
  return params;
}

type PanchangViewProps = {
  defaults: PanchangFormValue;
  variant?: "full" | "rahu-kaal" | "abhijit-muhurta";
  hideIntro?: boolean;
  hideResultsHeading?: boolean;
  todayIso?: string;
  citySlug?: string;
  initialResult?: PanchangResult;
  children?: ReactNode;
};

export function PanchangView({
  defaults,
  variant = "full",
  hideIntro = false,
  hideResultsHeading = false,
  todayIso,
  citySlug,
  initialResult,
  children,
}: PanchangViewProps) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const buildToday = todayIso ?? defaults.date;
  const timezone = resolveAlmanacTimezone(citySlug);
  const today = useLiveAlmanacToday(buildToday, timezone);
  const todayRef = useRef(today);
  todayRef.current = today;
  const rolloverAbortRef = useRef<AbortController | null>(null);

  useEffect(() => () => {
    rolloverAbortRef.current?.abort();
  }, []);

  const [form, setForm] = useState<PanchangFormValue>(defaults);
  const [submitted, setSubmitted] = useState<PanchangFormValue | null>(() =>
    toPanchangQuery(defaults) ? cloneForm(defaults) : null,
  );
  const autoPlaceStarted = useRef(false);

  const request = useMemo(() => (submitted ? toPanchangQuery(submitted) : null), [submitted]);
  const seedRequest = useMemo(() => toPanchangQuery(defaults), [defaults]);
  const seeded =
    initialResult &&
    request != null &&
    seedRequest != null &&
    request.date === seedRequest.date &&
    "latitude" in request &&
    "latitude" in seedRequest &&
    request.latitude === seedRequest.latitude &&
    request.longitude === seedRequest.longitude
      ? initialResult
      : undefined;
  const query = usePanchang(request, seeded);

  const syncUrl = useCallback(
    (nextForm: PanchangFormValue) => {
      const href = citySlug
        ? cityAlmanacFormHref("panchang", citySlug, nextForm, today)
        : `${pathname}?${writeSearchParams(nextForm).toString()}`;
      softNavigate(href, "replace");
    },
    [citySlug, pathname, today],
  );

  const commit = useCallback(
    (next: PanchangFormValue) => {
      if (!toPanchangQuery(next)) return;
      rolloverAbortRef.current?.abort();
      rolloverAbortRef.current = null;
      const snapshot = cloneForm(next);
      setForm(snapshot);
      setSubmitted(snapshot);
      syncUrl(snapshot);
    },
    [syncUrl],
  );

  // URL is already correct — do not router.replace again (soft day-nav).
  const applyFromUrl = useCallback(
    (next: PanchangFormValue, options?: AlmanacDateApplyOptions) => {
      rolloverAbortRef.current?.abort();
      rolloverAbortRef.current = null;

      const nextQuery = toPanchangQuery(next);
      if (options?.automaticTodayRollover) {
        if (!nextQuery) {
          setForm((prev) => (prev.date === buildToday ? { ...prev, date: next.date } : prev));
          return;
        }
        const controller = new AbortController();
        rolloverAbortRef.current = controller;
        void loadAlmanac<PanchangResult>("panchang", nextQuery, {
          signal: controller.signal,
          debounce: false,
        })
          .then((data) => {
            if (controller.signal.aborted) return;
            const snapshot = cloneForm(next);
            queryClient.setQueryData(["panchang", nextQuery], data);
            setForm(snapshot);
            setSubmitted(snapshot);
          })
          .catch(() => {
            // Graceful fallback: keep build-day date & initialResult if outside published window.
          });
        return;
      }

      if (!nextQuery) {
        setForm(next);
        return;
      }
      const snapshot = cloneForm(next);
      setForm(snapshot);
      setSubmitted(snapshot);
    },
    [buildToday, queryClient],
  );

  useEffect(() => {
    if (citySlug || autoPlaceStarted.current) return;
    // SSR-seeded hubs already have coordinates — do not swap place after paint (CLS / LCP).
    if (defaults.latitude != null && defaults.longitude != null) {
      autoPlaceStarted.current = true;
      return;
    }
    if (hubUrlHasPlaceParams()) {
      autoPlaceStarted.current = true;
      return;
    }
    autoPlaceStarted.current = true;
    const pagePath = pathname;
    let cancelled = false;
    void (async () => {
      const { place, source } = await resolveVisitorPlace({
        pageDefault: {
          city: defaults.city,
          country: defaults.country,
          latitude: defaults.latitude,
          longitude: defaults.longitude,
        },
      });
      if (cancelled || !place) return;
      // Skip if App Router already left this page (header/footer Link).
      if (typeof window !== "undefined" && window.location.pathname !== pagePath) return;
      if (source === "default" && toPanchangQuery(defaults)) {
        // URL/default already drives the form; nothing to apply.
        return;
      }
      if (source === "default") return;
      const next: PanchangFormValue = {
        ...defaults,
        date: todayRef.current,
        city: place.city,
        country: place.country,
        latitude: place.latitude,
        longitude: place.longitude,
      };
      commit(next);
    })();
    return () => {
      cancelled = true;
    };
  }, [citySlug, commit, defaults, pathname]);

  const onSubmit = useCallback(
    (next: PanchangFormValue) => {
      commit(next);
    },
    [commit],
  );

  const onShiftDate = useCallback(
    (days: number) => {
      const nextDate = shiftIsoDate(form.date, days);
      const next = { ...form, date: nextDate };
      setForm(next);
      if (submitted) commit(next);
    },
    [commit, form, submitted],
  );

  const onToday = useCallback(() => {
    const next = { ...form, date: today };
    setForm(next);
    if (submitted) commit(next);
  }, [commit, form, submitted, today]);

  const focused = variant !== "full";
  const showResults = submitted != null;
  const showSkeleton = showResults && !query.data && !query.isError;
  const errorMessage =
    query.error instanceof ApiError
      ? query.error.message
      : query.error
        ? query.error.message
        : "The calculation service did not respond.";

  return (
    <div className="flex flex-col gap-8">
      <AlmanacDateQuerySync
        kind="panchang"
        citySlug={citySlug}
        defaults={defaults}
        today={today}
        buildToday={buildToday}
        apply={applyFromUrl}
      />
      {focused || hideIntro ? null : (
        <div className="max-w-3xl">
          {showResults && query.data ? null : (
            <h1 className="font-serif text-display-lg text-on-surface">Panchang</h1>
          )}
          <p className={showResults && query.data ? "text-body-md text-on-surface-variant" : "mt-2 text-body-md text-on-surface-variant"}>
            The five limbs of a civil day at a chosen place: Tithi (lunar day), Vara (weekday),
            Nakshatra (the Moon’s mansion), Yoga, and Karana, with sunrise and the day’s muhurta
            windows. Choose a date and place, then calculate.
          </p>
        </div>
      )}

      <PanchangForm
        value={form}
        pending={query.isFetching}
        onChange={setForm}
        onSubmit={onSubmit}
        onShiftDate={onShiftDate}
        onToday={onToday}
        todayIso={today}
        submitLabel={
          variant === "rahu-kaal"
            ? "Show Rahu Kaal"
            : variant === "abhijit-muhurta"
              ? "Show Abhijit Muhurta"
              : undefined
        }
        ariaLabel={
          variant === "rahu-kaal"
            ? "Rahu Kaal date and place"
            : variant === "abhijit-muhurta"
              ? "Abhijit Muhurta date and place"
              : undefined
        }
      />

      {showSkeleton ? <PanchangLoadingSkeleton /> : null}

      {showResults && query.isError ? (
        <PanchangErrorCard message={errorMessage} onRetry={() => query.refetch()} />
      ) : null}

      {showResults && query.data && !query.isError && submitted ? (
        <>
          <PanchangResults
            snapshot={submitted}
            data={query.data}
            variant={variant}
            hidePageHeading={hideResultsHeading}
          />
          <NewsletterBox />
          <PageAd slot="upper" id="calculator-after-result" />
        </>
      ) : (
        <PageAd slot="upper" />
      )}

      <PageAd slot="middle" />

      {children}

      {variant === "full" && !citySlug && showResults && query.data && submitted ? (
        <div className="max-w-3xl">
          <RelatedLinks
            title="Next steps"
            headingLevel={3}
            links={[
              {
                href: pairedAlmanacHref("choghadiya", submitted, today),
                label:
                  submitted.date === today
                    ? "Check today's Choghadiya windows"
                    : "Check Choghadiya windows for this day",
                description: "Eight day and night watches from local sunrise and sunset.",
              },
            ]}
          />
        </div>
      ) : null}
    </div>
  );
}
