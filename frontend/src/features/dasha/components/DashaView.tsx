// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import type { BirthEventRequest, ChartRequest } from "@/shared/api/types";
import { ApiError } from "@/shared/api/types";

import type { BirthFormValue } from "@/features/chart/components/BirthDetailsFields";
import { useChart } from "@/features/chart/hooks/useChart";
import { useDasha } from "@/features/chart/hooks/useDasha";
import { emptyBirthForm, toBirthEventRequest, toChartRequest } from "@/features/chart/lib/birthRequest";
import {
  buildShareSearchParams,
  loadChartFormSession,
  saveChartFormSession,
} from "@/features/chart/lib/parseBirthChartSearch";
import { DashaErrorCard } from "@/features/dasha/components/DashaErrorCard";
import { DashaForm, isDashaFormComplete } from "@/features/dasha/components/DashaForm";
import { DashaLoadingSkeleton } from "@/features/dasha/components/DashaLoadingSkeleton";
import { DashaResults } from "@/features/dasha/components/DashaResults";
import { NewsletterBox } from "@/features/marketing/components/NewsletterBox";
import { useSaveCalculatedPerson } from "@/features/profile/hooks/useSaveCalculatedPerson";
import { pageUrl } from "@/lib/seo/jsonld";

function cloneForm(form: BirthFormValue): BirthFormValue {
  return { ...form };
}

function toDashaRequest(form: BirthFormValue): BirthEventRequest | null {
  // Share links omit lat/lon; still calculate from date/time/place like BirthChartView.
  if (form.unknownTime || !form.time) return null;
  return toBirthEventRequest(form);
}

function toKundliRequest(form: BirthFormValue): ChartRequest | null {
  if (form.unknownTime || !form.time) return null;
  return toChartRequest(form, "vedic");
}

type DashaViewProps = {
  defaults?: Partial<BirthFormValue>;
};

export function DashaView({ defaults }: DashaViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [form, setForm] = useState<BirthFormValue>(() => emptyBirthForm(defaults));
  const [submitted, setSubmitted] = useState<BirthFormValue | null>(() => {
    const initial = emptyBirthForm(defaults);
    return toDashaRequest(initial) ? cloneForm(initial) : null;
  });
  const [shareCopied, setShareCopied] = useState(false);

  const dashaRequest = useMemo(
    () => (submitted ? toDashaRequest(submitted) : null),
    [submitted],
  );
  const kundliRequest = useMemo(
    () => (submitted ? toKundliRequest(submitted) : null),
    [submitted],
  );
  const dashaQuery = useDasha(dashaRequest);
  const kundliQuery = useChart(kundliRequest);
  const { saveBirth } = useSaveCalculatedPerson();

  useEffect(() => {
    if (submitted) return;
    const stored = loadChartFormSession(pathname);
    if (!stored || !toDashaRequest(stored)) return;
    setForm(cloneForm(stored));
    setSubmitted(cloneForm(stored));
    router.replace(pathname);
  }, [pathname, router, submitted]);

  useEffect(() => {
    if (!dashaQuery.isSuccess || !submitted) return;
    saveBirth(submitted);
  }, [dashaQuery.isSuccess, submitted, saveBirth]);

  const onSubmit = useCallback(() => {
    if (!isDashaFormComplete(form) || !toDashaRequest(form)) return;
    const snapshot = cloneForm(form);
    setSubmitted(snapshot);
    saveChartFormSession(pathname, snapshot);
    router.replace(pathname);
  }, [form, pathname, router]);

  const onCopyShareLink = useCallback(async () => {
    if (!submitted) return;
    const qs = buildShareSearchParams(submitted).toString();
    const shareUrl = qs ? `${pageUrl(pathname)}?${qs}` : pageUrl(pathname);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2000);
    } catch {
      setShareCopied(false);
    }
  }, [pathname, submitted]);

  const showResults = submitted != null;
  const showSkeleton = showResults && !dashaQuery.data && !dashaQuery.isError;
  const errorMessage =
    dashaQuery.error instanceof ApiError
      ? dashaQuery.error.message
      : dashaQuery.error
        ? dashaQuery.error.message
        : "The dasha timeline could not be calculated.";

  return (
    <div className="flex flex-col gap-8">
      <DashaForm
        value={form}
        pending={dashaQuery.isFetching}
        onChange={setForm}
        onSubmit={onSubmit}
      />

      {showSkeleton ? <DashaLoadingSkeleton /> : null}

      {showResults && dashaQuery.isError ? (
        <DashaErrorCard message={errorMessage} onRetry={() => dashaQuery.refetch()} />
      ) : null}

      {showResults && dashaQuery.data && !dashaQuery.isError ? (
        <>
          <DashaResults
            form={submitted}
            timeline={dashaQuery.data}
            kundli={kundliQuery.data?.vedic ?? null}
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onCopyShareLink}
              className="inline-flex items-center justify-center border border-outline-variant bg-surface-container-lowest px-4 py-2 text-label-sm text-on-surface hover:border-primary hover:bg-surface-container-low"
            >
              Copy share link
            </button>
            {shareCopied ? (
              <span role="status" className="text-body-sm text-on-surface-variant">
                Share link copied
              </span>
            ) : null}
          </div>
          <NewsletterBox />
        </>
      ) : null}
    </div>
  );
}
