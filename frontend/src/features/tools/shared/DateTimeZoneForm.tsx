// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useMemo } from "react";

import {
  DEFAULT_PLANETARY_TIMEZONE,
  planetaryTimezoneOptions,
} from "@/features/tools/planetaryPositions/timezones";

export type DateTimeZoneValue = {
  date: string;
  time: string;
  timezone: string;
};

type DateTimeZoneFormProps = {
  value: DateTimeZoneValue;
  pending?: boolean;
  submitLabel?: string;
  onChange: (next: DateTimeZoneValue) => void;
  onSubmit: () => void;
  note?: string;
};

export function todayInZone(timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
}

export function defaultDateTimeZone(): DateTimeZoneValue {
  return {
    date: todayInZone(DEFAULT_PLANETARY_TIMEZONE),
    time: "12:00",
    timezone: DEFAULT_PLANETARY_TIMEZONE,
  };
}

export function DateTimeZoneForm({
  value,
  pending,
  submitLabel = "Calculate",
  onChange,
  onSubmit,
  note,
}: DateTimeZoneFormProps) {
  const zones = useMemo(() => planetaryTimezoneOptions(), []);
  const selected = zones.find((z) => z.timezone === value.timezone) ?? zones[0];

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="grid grid-cols-1 gap-3 rounded-xl bg-surface-container-low p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4"
    >
      <label className="flex flex-col gap-1.5" htmlFor="dtz-date">
        <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
          Date
        </span>
        <input
          id="dtz-date"
          type="date"
          required
          value={value.date}
          onChange={(event) => onChange({ ...value, date: event.target.value })}
          className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-body-md text-on-surface"
        />
      </label>
      <label className="flex flex-col gap-1.5" htmlFor="dtz-time">
        <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
          Time (24h)
        </span>
        <input
          id="dtz-time"
          type="time"
          required
          step={60}
          value={value.time}
          onChange={(event) => onChange({ ...value, time: event.target.value })}
          className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-body-md text-on-surface"
        />
      </label>
      <label className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-1" htmlFor="dtz-tz">
        <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
          Timezone
        </span>
        <select
          id="dtz-tz"
          value={value.timezone}
          onChange={(event) => {
            const timezone = event.target.value;
            onChange({ ...value, timezone, date: todayInZone(timezone) });
          }}
          className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-body-md text-on-surface"
        >
          {zones.map((zone) => (
            <option key={zone.timezone} value={zone.timezone}>
              {zone.label}
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-end sm:col-span-2 lg:col-span-1">
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-primary px-4 py-2.5 text-label-sm text-on-primary disabled:opacity-60"
        >
          {pending ? "Calculating…" : submitLabel}
        </button>
      </div>
      <p className="font-mono text-label-sm text-on-surface-variant sm:col-span-2 lg:col-span-4">
        {note ??
          `Ayanamsha: Lahiri · Clock place: ${selected?.city}, ${selected?.country}`}
      </p>
    </form>
  );
}

export function selectedZonePlace(timezone: string) {
  return planetaryTimezoneOptions().find((z) => z.timezone === timezone);
}
