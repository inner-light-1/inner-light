// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useRef, type FormEvent, type ReactNode } from "react";

import {
  PlaceAutocomplete,
  type PlaceAutocompleteHandle,
} from "@/features/location/components/PlaceAutocomplete";
import { resolvePlaceOnSubmit } from "@/features/location/lib/resolvePlaceSubmit";
import { formatCoordinates } from "@/features/location/lib/formatCoordinates";
import { DateStepper } from "@/features/panchang/components/DateStepper";
import { formatIsoDate } from "@/features/panchang/lib/civilTime";

export type PanchangFormValue = {
  date: string;
  city: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
};

const fieldInputClass =
  "w-full rounded-lg bg-surface-container-low px-4 py-2.5 text-body-md text-on-surface outline-none transition-colors focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary disabled:opacity-40";

type PanchangFormProps = {
  value: PanchangFormValue;
  pending: boolean;
  onChange: (value: PanchangFormValue) => void;
  onSubmit: (value: PanchangFormValue) => void;
  onShiftDate: (days: number) => void;
  onToday: () => void;
  todayIso?: string;
  submitLabel?: string;
  ariaLabel?: string;
  dateInputId?: string;
};

function FieldLabel({ htmlFor, children }: { htmlFor?: string; children: ReactNode }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1 block font-mono text-label-sm uppercase tracking-wider text-on-surface-variant"
    >
      {children}
    </label>
  );
}

function ArrowIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path className="stroke-on-primary" strokeWidth="1.5" d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

export function PanchangForm({
  value,
  pending,
  onChange,
  onSubmit,
  onShiftDate,
  onToday,
  todayIso,
  submitLabel = "Show panchang",
  ariaLabel = "Panchang date and place",
  dateInputId = "panchang-date",
}: PanchangFormProps) {
  const placeRef = useRef<PlaceAutocompleteHandle>(null);
  const hasCoords = value.latitude != null && value.longitude != null;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const resolved = resolvePlaceOnSubmit(value, placeRef.current);
    if (!resolved.ok) return;
    const next: PanchangFormValue = {
      ...value,
      city: resolved.place.city,
      country: resolved.place.country,
      latitude: resolved.place.latitude,
      longitude: resolved.place.longitude,
    };
    onChange(next);
    if (!next.date) return;
    onSubmit(next);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex min-w-0 flex-col gap-6 rounded-lg border border-outline-variant bg-surface-container-lowest p-6 md:p-8"
      aria-label={ariaLabel}
    >
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-3">
        <div>
          <PlaceAutocomplete
            ref={placeRef}
            label="Place"
            city={value.city}
            country={value.country}
            offerCurrentLocation
            persistVisitorPlace
            onChange={(place) =>
              onChange({
                ...value,
                city: place.city,
                country: place.country,
                latitude: place.latitude ?? null,
                longitude: place.longitude ?? null,
              })
            }
          />
          {hasCoords ? (
            <p className="mt-2 font-mono text-body-sm text-secondary">
              {formatCoordinates(value.latitude as number, value.longitude as number)}
            </p>
          ) : (
            <p className="mt-2 text-body-sm text-on-surface-variant">
              Choose a suggestion to confirm the place.
            </p>
          )}
        </div>

        <div className="min-w-0">
          <DateStepper
            date={value.date}
            today={todayIso}
            pending={pending}
            onShiftDate={onShiftDate}
            onToday={onToday}
          />
        </div>

        <div>
          <FieldLabel htmlFor={dateInputId}>Civil date</FieldLabel>
          <input
            id={dateInputId}
            required
            type="date"
            value={value.date}
            disabled={pending}
            onChange={(event) => onChange({ ...value, date: event.target.value })}
            className={`${fieldInputClass} font-mono`}
          />
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-body-sm text-on-surface">{formatIsoDate(value.date)}</p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-8 py-3 text-label-sm text-on-primary hover:bg-primary-container disabled:opacity-50 sm:w-auto"
        >
          {pending ? "Calculating…" : submitLabel}
          {pending ? null : <ArrowIcon />}
        </button>
      </div>
    </form>
  );
}
