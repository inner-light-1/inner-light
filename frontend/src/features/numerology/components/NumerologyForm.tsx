// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useState, type FormEvent } from "react";

import type { NumerologySystem } from "@/shared/api/types";

import { NumerologySystemTabs } from "@/features/numerology/components/NumerologySystemTabs";
import { weekdayUtc } from "@/features/numerology/lib/formatNumber";
import { formatIsoDate } from "@/features/panchang/lib/civilTime";
import { NameAutocomplete } from "@/features/profile/components/NameAutocomplete";
import { applyPersonToNumerology } from "@/features/profile/lib/mapping";

const fieldInputClass =
  "w-full rounded-lg bg-surface-container-low px-4 py-2.5 text-body-md text-on-surface outline-none transition-colors focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary disabled:opacity-40";

export type NumerologyFormValue = {
  fullName: string;
  birthDate: string;
  targetDate: string;
  system: NumerologySystem;
};

type NumerologyFormProps = {
  value: NumerologyFormValue;
  pending: boolean;
  onChange: (value: NumerologyFormValue) => void;
  onSubmit: () => void;
};

function ArrowIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path className="stroke-on-primary" strokeWidth="1.5" d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

function systemLabel(system: NumerologySystem): string {
  return system === "chaldean" ? "Chaldean (Cheiro)" : "Pythagorean";
}

export function NumerologyForm({ value, pending, onChange, onSubmit }: NumerologyFormProps) {
  const [attempted, setAttempted] = useState(false);
  const nameMissing = !value.fullName.trim();
  const dateMissing = !value.birthDate;
  const weekday = value.birthDate ? weekdayUtc(value.birthDate) : "";
  const filledSummary =
    !nameMissing && value.birthDate
      ? [
          value.fullName.trim(),
          `${formatIsoDate(value.birthDate)}${weekday ? ` (${weekday})` : ""}`,
          systemLabel(value.system),
        ].join(" · ")
      : null;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    if (nameMissing || dateMissing || !value.targetDate) return;
    onSubmit();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-6 rounded-lg border border-outline-variant bg-surface-container-lowest p-6 md:p-8"
      aria-label="Numerology name and dates"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="numerology-name"
            className="mb-1 block font-mono text-label-sm uppercase tracking-wider text-on-surface-variant"
          >
            Full name
          </label>
          <NameAutocomplete
            id="numerology-name"
            required
            value={value.fullName}
            disabled={pending}
            placeholder="e.g. Ananya Sharma"
            className={fieldInputClass}
            onChangeName={(fullName) => onChange({ ...value, fullName })}
            onSelectPerson={(person) => onChange(applyPersonToNumerology(value, person))}
          />
          {attempted && nameMissing ? (
            <p className="mt-2 text-body-sm text-error">Enter a full name.</p>
          ) : null}
        </div>
        <div>
          <label
            htmlFor="numerology-birth-date"
            className="mb-1 block font-mono text-label-sm uppercase tracking-wider text-on-surface-variant"
          >
            Birth date
          </label>
          <input
            id="numerology-birth-date"
            required
            type="date"
            value={value.birthDate}
            disabled={pending}
            onChange={(event) => onChange({ ...value, birthDate: event.target.value })}
            className={`${fieldInputClass} font-mono`}
          />
          {attempted && dateMissing ? (
            <p className="mt-2 text-body-sm text-error">Enter a birth date.</p>
          ) : null}
        </div>
        <div>
          <label
            htmlFor="numerology-target-date"
            className="mb-1 block font-mono text-label-sm uppercase tracking-wider text-on-surface-variant"
          >
            For this date
          </label>
          <input
            id="numerology-target-date"
            required
            type="date"
            value={value.targetDate}
            disabled={pending}
            onChange={(event) => onChange({ ...value, targetDate: event.target.value })}
            className={`${fieldInputClass} font-mono`}
          />
          <p className="mt-1 text-body-sm text-on-surface-variant">
            Personal year, month, and day. Defaults to today.
          </p>
        </div>
        <div>
          <p className="mb-1 font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
            Letter system
          </p>
          <NumerologySystemTabs
            value={value.system}
            disabled={pending}
            onChange={(system) => onChange({ ...value, system })}
          />
        </div>
      </div>
      <p className="text-body-sm text-on-surface-variant">
        Pythagorean assigns 1–9 to A–Z. Chaldean (Cheiro) assigns 1–8; no letter is 9. Life Path,
        birth day, personal cycles, pinnacles, and the Lo Shu grid always use the birth date.
      </p>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {filledSummary ? (
          <p className="font-mono text-body-sm text-on-surface-variant">{filledSummary}</p>
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-8 py-3 text-label-sm text-on-primary hover:bg-primary-container disabled:opacity-50 sm:w-auto"
        >
          {pending ? "Calculating…" : "Calculate numbers and Life Path"}
          {pending ? null : <ArrowIcon />}
        </button>
      </div>
    </form>
  );
}
