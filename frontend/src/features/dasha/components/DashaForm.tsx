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

type DashaFormProps = {
  value: BirthFormValue;
  onChange: (value: BirthFormValue) => void;
  onSubmit: () => void;
  pending: boolean;
};

function ArrowIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path className="stroke-on-primary" strokeWidth="1.5" d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

export function isDashaFormComplete(value: BirthFormValue): boolean {
  return isBirthFormComplete(value) && !value.unknownTime && Boolean(value.time);
}

export function DashaForm({ value, onChange, onSubmit, pending }: DashaFormProps) {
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
    if (
      next.city !== value.city ||
      next.country !== value.country ||
      next.latitude !== value.latitude ||
      next.longitude !== value.longitude
    ) {
      onChange(next);
    }
    if (!isDashaFormComplete(next)) return;
    onSubmit();
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6 rounded-lg border border-outline-variant bg-surface-container-lowest p-6 md:p-8"
    >
      <div>
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Birth details</p>
        <h2 className="mt-1 font-serif text-headline-md text-on-surface">Calculate Vimshottari Dasha</h2>
        <p className="mt-1 text-body-md text-on-surface-variant">
          Date, time, and place. A clock time is required: the opening Mahadasha is counted from the
          Moon’s exact Nakshatra.
        </p>
      </div>

      <BirthDetailsFields
        value={value}
        onChange={onChange}
        pending={pending}
        attempted={attempted}
        idPrefix="dasha"
        showAyanamsha
        placeRef={placeRef}
      />

      {attempted && value.unknownTime ? (
        <p className="text-body-sm text-error">
          Vimshottari Dasha needs a known birth time. Uncheck Time unknown, or calculate a birth
          chart for sign-only positions.
        </p>
      ) : null}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-8 py-3 text-label-sm text-on-primary hover:bg-primary-container disabled:opacity-50 sm:w-auto"
        >
          {pending ? "Calculating…" : "Calculate dasha"}
          {pending ? null : <ArrowIcon />}
        </button>
      </div>
    </form>
  );
}
