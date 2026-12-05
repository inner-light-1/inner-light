// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import type { NumerologyProfileRequest, NumerologySystem } from "@/shared/api/types";
import { ApiError } from "@/shared/api/types";

import { NumerologyErrorCard } from "@/features/numerology/components/NumerologyErrorCard";
import { NumerologyForm, type NumerologyFormValue } from "@/features/numerology/components/NumerologyForm";
import { NumerologyLoadingSkeleton } from "@/features/numerology/components/NumerologyLoadingSkeleton";
import { NumerologyResults } from "@/features/numerology/components/NumerologyResults";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { NewsletterBox } from "@/features/marketing/components/NewsletterBox";
import { useNumerologyProfile } from "@/features/numerology/hooks/useNumerologyProfile";
import { useSaveCalculatedPerson } from "@/features/profile/hooks/useSaveCalculatedPerson";

function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA").format(new Date());
}

function toRequest(form: NumerologyFormValue): NumerologyProfileRequest | null {
  const fullName = form.fullName.trim();
  if (!fullName || !form.birthDate || !form.targetDate) return null;
  return {
    full_name: fullName,
    birth_date: form.birthDate,
    target_date: form.targetDate,
    system: form.system,
  };
}

type NumerologyViewProps = {
  defaults?: Partial<NumerologyFormValue>;
  variant?: "full" | "life-path";
  children?: ReactNode;
};

export function NumerologyView({ defaults, variant = "full", children }: NumerologyViewProps) {
  const [form, setForm] = useState<NumerologyFormValue>({
    fullName: defaults?.fullName ?? "",
    birthDate: defaults?.birthDate ?? "",
    targetDate: defaults?.targetDate ?? todayIso(),
    system: defaults?.system ?? "pythagorean",
  });
  const [submitted, setSubmitted] = useState<NumerologyFormValue | null>(null);

  const request = useMemo(() => (submitted ? toRequest(submitted) : null), [submitted]);
  const query = useNumerologyProfile(request);
  const { saveNumerology } = useSaveCalculatedPerson();

  useEffect(() => {
    if (!query.isSuccess || !submitted) return;
    saveNumerology(submitted);
  }, [query.isSuccess, submitted, saveNumerology]);

  const onSubmit = useCallback(() => {
    if (!toRequest(form)) return;
    setSubmitted({ ...form, fullName: form.fullName.trim() });
  }, [form]);

  const onFormChange = useCallback((next: NumerologyFormValue) => {
    setForm(next);
    setSubmitted((current) => {
      if (!current || current.system === next.system) return current;
      return { ...current, system: next.system };
    });
  }, []);

  const onSystemChange = useCallback((system: NumerologySystem) => {
    onFormChange({ ...form, system });
  }, [form, onFormChange]);

  const showResults = submitted != null;
  const showSkeleton = showResults && !query.data && !query.isError;
  const errorMessage =
    query.error instanceof ApiError
      ? query.error.message
      : query.error
        ? query.error.message
        : "The numbers could not be calculated.";

  return (
    <div className="flex flex-col gap-8">
      <NumerologyForm
        value={form}
        pending={query.isFetching}
        onChange={onFormChange}
        onSubmit={onSubmit}
      />

      {showSkeleton ? <NumerologyLoadingSkeleton /> : null}

      {showResults && query.isError ? (
        <NumerologyErrorCard message={errorMessage} onRetry={() => query.refetch()} />
      ) : null}

      {showResults && query.data && !query.isError ? (
        <>
          <NumerologyResults
            data={query.data}
            onSystemChange={onSystemChange}
            variant={variant}
          />
          <NewsletterBox />
        </>
      ) : null}

      {children}

      {showResults && query.data && !query.isError ? (
        <div className="max-w-3xl">
          <RelatedLinks
            title="Next steps"
            headingLevel={3}
            links={[
              {
                href: "/astrology/birth-chart",
                label: "See your Vedic Birth Chart (Kundli) too",
                description: "The D1 Kundli from the same birth date, plus time and place.",
              },
            ]}
          />
        </div>
      ) : null}
    </div>
  );
}
