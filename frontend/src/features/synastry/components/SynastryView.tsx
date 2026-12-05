// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import type { SynastryRequest } from "@/shared/api/types";
import { ApiError } from "@/shared/api/types";

import type { BirthFormValue } from "@/features/chart/components/BirthDetailsFields";
import { emptyBirthForm, toBirthEventRequest } from "@/features/chart/lib/birthRequest";
import { useSaveCalculatedPerson } from "@/features/profile/hooks/useSaveCalculatedPerson";
import { SynastryErrorCard } from "@/features/synastry/components/SynastryErrorCard";
import { SynastryForm } from "@/features/synastry/components/SynastryForm";
import { SynastryLoadingSkeleton } from "@/features/synastry/components/SynastryLoadingSkeleton";
import { SynastryResults } from "@/features/synastry/components/SynastryResults";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { NewsletterBox } from "@/features/marketing/components/NewsletterBox";
import { useSynastry } from "@/features/synastry/hooks/useSynastry";

function cloneForm(form: BirthFormValue): BirthFormValue {
  return { ...form };
}

function emptyPerson(): BirthFormValue {
  return emptyBirthForm({ houseSystem: "P" });
}

function toRequest(personA: BirthFormValue, personB: BirthFormValue): SynastryRequest | null {
  const a = toBirthEventRequest(personA);
  const b = toBirthEventRequest(personB);
  if (!a || !b) return null;
  return { person_a: a, person_b: b };
}

export function SynastryView({ children }: { children?: ReactNode }) {
  const [personA, setPersonA] = useState<BirthFormValue>(emptyPerson);
  const [personB, setPersonB] = useState<BirthFormValue>(emptyPerson);
  const [submitted, setSubmitted] = useState<{ a: BirthFormValue; b: BirthFormValue } | null>(null);

  const request = useMemo(
    () => (submitted ? toRequest(submitted.a, submitted.b) : null),
    [submitted],
  );
  const query = useSynastry(request);
  const { saveBirth } = useSaveCalculatedPerson();

  useEffect(() => {
    if (!query.isSuccess || !submitted) return;
    saveBirth(submitted.a);
    saveBirth(submitted.b);
  }, [query.isSuccess, submitted, saveBirth]);

  const onSubmit = useCallback((nextA: BirthFormValue, nextB: BirthFormValue) => {
    if (!toRequest(nextA, nextB)) return;
    setSubmitted({ a: cloneForm(nextA), b: cloneForm(nextB) });
  }, []);

  const showResults = submitted != null;
  const showSkeleton = showResults && !query.data && !query.isError;
  const errorMessage =
    query.error instanceof ApiError
      ? query.error.message
      : query.error
        ? query.error.message
        : "The charts could not be compared.";

  return (
    <div className="flex flex-col gap-8">
      <SynastryForm
        personA={personA}
        personB={personB}
        pending={query.isFetching}
        onChangeA={setPersonA}
        onChangeB={setPersonB}
        onSubmit={onSubmit}
      />

      {showSkeleton ? <SynastryLoadingSkeleton /> : null}

      {showResults && query.isError ? (
        <SynastryErrorCard message={errorMessage} onRetry={() => query.refetch()} />
      ) : null}

      {showResults && query.data && !query.isError && submitted ? (
        <>
          <SynastryResults personA={submitted.a} personB={submitted.b} data={query.data} />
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
                label: "Calculate your own full chart",
                description: "The Vedic Kundli for one birth, not a comparison.",
              },
            ]}
          />
        </div>
      ) : null}
    </div>
  );
}
