// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import type { ReactNode, Ref } from "react";

import { TermLabel } from "@/shared/components/TermLabel";

import {
  PlaceAutocomplete,
  type PlaceAutocompleteHandle,
} from "@/features/location/components/PlaceAutocomplete";
import { formatCoordinates } from "@/features/location/lib/formatCoordinates";
import { FieldHint } from "@/features/chart/components/FieldHint";
import { NameAutocomplete } from "@/features/profile/components/NameAutocomplete";
import { birthFormFromPerson } from "@/features/profile/lib/mapping";

/** Kept for profile/session compatibility; not used by chart calculations. */
export type BirthGender = "" | "female" | "male" | "other";

export type AyanamshaValue = "lahiri";

export type BirthFormValue = {
  name: string;
  gender: BirthGender;
  date: string;
  time: string;
  unknownTime: boolean;
  city: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  houseSystem: string;
  ayanamsha: AyanamshaValue;
};

export const HOUSE_SYSTEMS = [
  { value: "W", label: "Whole sign" },
  { value: "P", label: "Placidus" },
  { value: "K", label: "Koch" },
] as const;

const AYANAMSHA_OPTIONS: { value: AyanamshaValue; label: string }[] = [
  { value: "lahiri", label: "Lahiri" },
];

const fieldInputClass =
  "w-full rounded-lg bg-surface-container-low px-4 py-2.5 text-body-md text-on-surface outline-none transition-colors focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary disabled:opacity-40";

export function isBirthFormComplete(value: BirthFormValue): boolean {
  if (!value.date || !value.city.trim() || !value.country.trim()) return false;
  if (value.latitude == null || value.longitude == null) return false;
  if (!value.unknownTime && !value.time) return false;
  return true;
}

function FieldLabel({
  htmlFor,
  hint,
  children,
}: {
  htmlFor?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="mb-1 flex items-center">
      <label
        htmlFor={htmlFor}
        className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant"
      >
        {children}
      </label>
      {hint ? <FieldHint text={hint} /> : null}
    </div>
  );
}

function SatelliteIcon() {
  return (
    <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle className="stroke-secondary" cx="12" cy="12" r="3" strokeWidth="1.5" />
      <path
        className="stroke-secondary"
        strokeWidth="1.5"
        d="M5 5c2.8 2.2 8.2 2.2 11 0M5 19c2.8-2.2 8.2-2.2 11 0M3 12h3M18 12h3"
      />
    </svg>
  );
}

function timezoneChip(country: string): string | null {
  if (country.trim().toLowerCase() === "india") return "UTC+05:30";
  return null;
}

type BirthDetailsFieldsProps = {
  value: BirthFormValue;
  onChange: (value: BirthFormValue) => void;
  pending: boolean;
  attempted: boolean;
  idPrefix: string;
  showAyanamsha?: boolean;
  placeRef?: Ref<PlaceAutocompleteHandle>;
  skipLastPlacePrefill?: boolean;
};

export function BirthDetailsFields({
  value,
  onChange,
  pending,
  attempted,
  idPrefix,
  showAyanamsha = true,
  placeRef,
  skipLastPlacePrefill = false,
}: BirthDetailsFieldsProps) {
  const timeMissing = !value.unknownTime && !value.time;
  const hasCoords = value.latitude != null && value.longitude != null;
  const tz = timezoneChip(value.country);
  const nameId = `${idPrefix}-name`;
  const dateId = `${idPrefix}-date`;
  const timeId = `${idPrefix}-time`;
  const ayanamshaId = `${idPrefix}-ayanamsha`;
  const houseId = `${idPrefix}-house-system`;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor={nameId}>Name</FieldLabel>
          <NameAutocomplete
            id={nameId}
            value={value.name}
            disabled={pending}
            placeholder="e.g. Priya Sharma"
            className={fieldInputClass}
            onChangeName={(name) => onChange({ ...value, name })}
            onSelectPerson={(person) => onChange(birthFormFromPerson(person))}
          />
        </div>
        <div>
          <FieldLabel htmlFor={dateId}>Birth date</FieldLabel>
          <input
            id={dateId}
            required
            type="date"
            value={value.date}
            disabled={pending}
            onChange={(event) => onChange({ ...value, date: event.target.value })}
            className={`${fieldInputClass} font-mono`}
          />
          {attempted && !value.date ? (
            <p className="mt-2 text-body-sm text-error">Enter a birth date.</p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
        <div className="min-w-0 flex-1">
          <FieldLabel htmlFor={timeId}>Birth time</FieldLabel>
          <input
            id={timeId}
            type="time"
            inputMode="numeric"
            value={value.time}
            disabled={pending || value.unknownTime}
            onChange={(event) => onChange({ ...value, time: event.target.value })}
            className={`${fieldInputClass} font-mono`}
            aria-invalid={attempted && timeMissing}
          />
          {attempted && timeMissing ? (
            <p className="mt-2 text-body-sm text-error">
              Enter a birth time, or check Time unknown.
            </p>
          ) : null}
        </div>
        <label className="flex cursor-pointer items-center gap-2 pb-2.5">
          <input
            type="checkbox"
            checked={value.unknownTime}
            disabled={pending}
            className="h-4 w-4 accent-primary"
            onChange={(event) =>
              onChange({
                ...value,
                unknownTime: event.target.checked,
                time: event.target.checked ? "" : value.time,
              })
            }
          />
          <span className="text-body-md text-on-surface-variant">Time unknown</span>
        </label>
      </div>

      <div>
        <PlaceAutocomplete
          ref={placeRef}
          city={value.city}
          country={value.country}
          skipLastPlacePrefill={skipLastPlacePrefill}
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
          <span className="mt-2 inline-flex items-center gap-1.5 rounded bg-surface-container px-3 py-1 font-mono text-body-sm text-secondary">
            <SatelliteIcon />
            {formatCoordinates(value.latitude as number, value.longitude as number)}
            {tz ? ` • ${tz}` : null}
          </span>
        ) : (
          <p className="mt-2 text-body-sm text-on-surface-variant">
            Choose a suggestion to confirm the place. Coordinates appear after you pick one.
          </p>
        )}
      </div>

      <div className={showAyanamsha ? "grid grid-cols-1 gap-4 sm:grid-cols-2" : undefined}>
        {showAyanamsha ? (
          <div>
            <FieldLabel htmlFor={ayanamshaId} hint="Which method is used to align the zodiac to the stars.">
              <TermLabel type="term" value="ayanamsha" />
            </FieldLabel>
            <select
              id={ayanamshaId}
              value={value.ayanamsha}
              disabled={pending}
              onChange={(event) =>
                onChange({ ...value, ayanamsha: event.target.value as AyanamshaValue })
              }
              className={fieldInputClass}
            >
              {AYANAMSHA_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <div>
          <FieldLabel htmlFor={houseId} hint="How the chart is divided into 12 houses">
            House system
          </FieldLabel>
          <select
            id={houseId}
            value={value.houseSystem}
            disabled={pending}
            onChange={(event) => onChange({ ...value, houseSystem: event.target.value })}
            className={fieldInputClass}
          >
            {HOUSE_SYSTEMS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {showAyanamsha ? (
            <p className="mt-1 text-body-sm text-on-surface-variant">
              Used for the Western chart. Vedic houses stay whole-sign.
            </p>
          ) : (
            <p className="mt-1 text-body-sm text-on-surface-variant">
              Used for house overlays when birth time is known.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
