// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useCallback, useMemo, useState, type FormEvent, type ReactNode } from "react";

import {
  ApiError,
  getPlanetaryPositions,
  type PlanetaryPositions,
} from "@/shared/api/client";
import { SkyPositionsTable } from "@/features/sky/components/SkyPositionsTable";
import {
  DEFAULT_PLANETARY_TIMEZONE,
  planetaryTimezoneOptions,
} from "@/features/tools/planetaryPositions/timezones";

function todayIso(timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
}

type PlanetaryPositionsViewProps = {
  children?: ReactNode;
};

export function PlanetaryPositionsView({ children }: PlanetaryPositionsViewProps) {
  const zones = useMemo(() => planetaryTimezoneOptions(), []);
  const [timezone, setTimezone] = useState(DEFAULT_PLANETARY_TIMEZONE);
  const [date, setDate] = useState(() => todayIso(DEFAULT_PLANETARY_TIMEZONE));
  const [time, setTime] = useState("12:00");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [positions, setPositions] = useState<PlanetaryPositions | null>(null);

  const selected = zones.find((z) => z.timezone === timezone) ?? zones[0];

  const onSubmit = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      if (!selected) return;
      setPending(true);
      setError(null);
      try {
        const data = await getPlanetaryPositions({
          birth_date: date,
          birth_time: time.length === 5 ? `${time}:00` : time,
          place: { latitude: selected.latitude, longitude: selected.longitude },
        });
        setPositions(data);
      } catch (err) {
        setPositions(null);
        setError(
          err instanceof ApiError
            ? err.message
            : err instanceof Error
              ? err.message
              : "Positions could not be calculated.",
        );
      } finally {
        setPending(false);
      }
    },
    [date, time, selected],
  );

  return (
    <div className="flex flex-col gap-8">
      <form
        onSubmit={onSubmit}
        className="grid grid-cols-1 gap-3 rounded-xl bg-surface-container-low p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4"
      >
        <label className="flex flex-col gap-1.5" htmlFor="pp-date">
          <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
            Date
          </span>
          <input
            id="pp-date"
            type="date"
            required
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-body-md text-on-surface"
          />
        </label>
        <label className="flex flex-col gap-1.5" htmlFor="pp-time">
          <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
            Time (24h)
          </span>
          <input
            id="pp-time"
            type="time"
            required
            step={60}
            value={time}
            onChange={(event) => setTime(event.target.value)}
            className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-body-md text-on-surface"
          />
        </label>
        <label className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-1" htmlFor="pp-tz">
          <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
            Timezone
          </span>
          <select
            id="pp-tz"
            value={timezone}
            onChange={(event) => {
              const next = event.target.value;
              setTimezone(next);
              setDate(todayIso(next));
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
            {pending ? "Calculating…" : "Show positions"}
          </button>
        </div>
        <p className="font-mono text-label-sm text-on-surface-variant sm:col-span-2 lg:col-span-4">
          Ayanamsha: Lahiri · Place used for clock: {selected?.city}, {selected?.country}
        </p>
      </form>

      {error ? (
        <p className="rounded-lg border border-error/40 bg-error/10 px-4 py-3 text-body-md text-error" role="alert">
          {error}
        </p>
      ) : null}

      {positions ? (
        <section className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
          <SkyPositionsTable positions={positions} />
        </section>
      ) : null}

      {children}
    </div>
  );
}
