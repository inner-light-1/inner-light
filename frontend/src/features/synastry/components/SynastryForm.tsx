// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useRef, useState, type FormEvent, type RefObject } from "react";

import {
  BirthDetailsFields,
  isBirthFormComplete,
  type BirthFormValue,
} from "@/features/chart/components/BirthDetailsFields";
import type { PlaceAutocompleteHandle } from "@/features/location/components/PlaceAutocomplete";
import { resolvePlaceOnSubmit } from "@/features/location/lib/resolvePlaceSubmit";

type SynastryFormProps = {
  personA: BirthFormValue;
  personB: BirthFormValue;
  pending: boolean;
  onChangeA: (value: BirthFormValue) => void;
  onChangeB: (value: BirthFormValue) => void;
  onSubmit: (personA: BirthFormValue, personB: BirthFormValue) => void;
};

function ArrowIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path className="stroke-on-primary" strokeWidth="1.5" d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

function applyResolvedPlace(
  value: BirthFormValue,
  place: PlaceAutocompleteHandle | null,
): BirthFormValue | null {
  const resolved = resolvePlaceOnSubmit(value, place);
  if (!resolved.ok) return null;
  return {
    ...value,
    city: resolved.place.city,
    country: resolved.place.country,
    latitude: resolved.place.latitude,
    longitude: resolved.place.longitude,
  };
}

function PersonPanel({
  kicker,
  title,
  idPrefix,
  value,
  pending,
  attempted,
  onChange,
  placeRef,
  skipLastPlacePrefill,
}: {
  kicker: string;
  title: string;
  idPrefix: string;
  value: BirthFormValue;
  pending: boolean;
  attempted: boolean;
  onChange: (value: BirthFormValue) => void;
  placeRef: RefObject<PlaceAutocompleteHandle>;
  skipLastPlacePrefill?: boolean;
}) {
  const headingId = `${idPrefix}-heading`;
  return (
    <div
      role="group"
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-lg bg-surface-container-low p-4 md:p-6"
    >
      <div>
        <p className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
          {kicker}
        </p>
        <h2 id={headingId} className="mt-1 font-serif text-headline-sm text-on-surface">
          {title}
        </h2>
      </div>
      <BirthDetailsFields
        value={value}
        onChange={onChange}
        pending={pending}
        attempted={attempted}
        idPrefix={idPrefix}
        showAyanamsha={false}
        placeRef={placeRef}
        skipLastPlacePrefill={skipLastPlacePrefill}
      />
    </div>
  );
}

export function SynastryForm({
  personA,
  personB,
  pending,
  onChangeA,
  onChangeB,
  onSubmit,
}: SynastryFormProps) {
  const [attempted, setAttempted] = useState(false);
  const placeRefA = useRef<PlaceAutocompleteHandle>(null);
  const placeRefB = useRef<PlaceAutocompleteHandle>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    const nextA = applyResolvedPlace(personA, placeRefA.current);
    const nextB = applyResolvedPlace(personB, placeRefB.current);
    if (!nextA || !nextB) return;
    if (nextA !== personA) onChangeA(nextA);
    if (nextB !== personB) onChangeB(nextB);
    if (!isBirthFormComplete(nextA) || !isBirthFormComplete(nextB)) return;
    onSubmit(nextA, nextB);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6 rounded-lg border border-outline-variant bg-surface-container-lowest p-4 md:p-8"
      aria-label="Two birth details for synastry"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <PersonPanel
          kicker="First chart · Native A"
          title="Person A"
          idPrefix="person-a"
          value={personA}
          pending={pending}
          attempted={attempted}
          onChange={onChangeA}
          placeRef={placeRefA}
        />
        <PersonPanel
          kicker="Second chart · Native B"
          title="Person B"
          idPrefix="person-b"
          value={personB}
          pending={pending}
          attempted={attempted}
          onChange={onChangeB}
          placeRef={placeRefB}
          skipLastPlacePrefill
        />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-body-sm text-on-surface-variant">
          Major aspects between the two tropical charts, plus Ashta Koota when both birth times are
          known. For directional kootas, Person A is vara and Person B is vadhu. House overlays and
          Mangal Dosha are included only when that person’s birth time is known.
        </p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-8 py-3 text-label-sm text-on-primary hover:bg-primary-container disabled:opacity-50 sm:w-auto"
        >
          {pending ? "Computing…" : "Compute compatibility"}
          {pending ? null : <ArrowIcon />}
        </button>
      </div>
    </form>
  );
}
