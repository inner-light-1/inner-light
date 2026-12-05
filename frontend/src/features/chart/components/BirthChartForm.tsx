// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useRef, useState, type FormEvent } from "react";

import {
  BirthDetailsFields,
  isBirthFormComplete,
  type BirthFormValue,
} from "@/features/chart/components/BirthDetailsFields";
import type { PlaceAutocompleteHandle } from "@/features/location/components/PlaceAutocomplete";
import { resolvePlaceOnSubmit } from "@/features/location/lib/resolvePlaceSubmit";

export type { AyanamshaValue, BirthFormValue, BirthGender } from "@/features/chart/components/BirthDetailsFields";

type BirthChartFormProps = {
  value: BirthFormValue;
  onChange: (value: BirthFormValue) => void;
  onSubmit: (value: BirthFormValue) => void;
  pending: boolean;
  showAyanamsha?: boolean;
  heading?: string;
};

function ArrowIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path className="stroke-on-primary" strokeWidth="1.5" d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

export function BirthChartForm({
  value,
  onChange,
  onSubmit,
  pending,
  showAyanamsha = true,
  heading = "Calculate a natal chart",
}: BirthChartFormProps) {
  const [attempted, setAttempted] = useState(false);
  const placeRef = useRef<PlaceAutocompleteHandle>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    const resolved = resolvePlaceOnSubmit(value, placeRef.current);
    if (!resolved.ok) return;
    const next: BirthFormValue = {
      ...value,
      city: resolved.place.city,
      country: resolved.place.country,
      latitude: resolved.place.latitude,
      longitude: resolved.place.longitude,
    };
    if (next !== value) onChange(next);
    if (!isBirthFormComplete(next)) return;
    onSubmit(next);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6 rounded-lg border border-outline-variant bg-surface-container-lowest p-6 md:p-8"
    >
      <div>
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Birth details</p>
        <h2 className="mt-1 font-serif text-headline-md text-on-surface">{heading}</h2>
        <p className="mt-1 text-body-md text-on-surface-variant">
          Date, time, and place. A clock time is required for the rising sign and houses.
        </p>
      </div>

      <BirthDetailsFields
        value={value}
        onChange={onChange}
        pending={pending}
        attempted={attempted}
        idPrefix="chart"
        showAyanamsha={showAyanamsha}
        placeRef={placeRef}
      />

      <div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-8 py-3 text-label-sm text-on-primary hover:bg-primary-container disabled:opacity-50 sm:w-auto"
        >
          {pending ? "Calculating…" : "Calculate chart"}
          {pending ? null : <ArrowIcon />}
        </button>
      </div>
    </form>
  );
}
