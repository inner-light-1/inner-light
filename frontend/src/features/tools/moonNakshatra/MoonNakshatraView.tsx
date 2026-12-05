// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useCallback, useState, type ReactNode } from "react";

import { ApiError, getPlanetaryPositions } from "@/shared/api/client";
import { formatAbsoluteDms, formatDms } from "@/features/chart/lib/formatDegree";
import { degreeInSign, nakshatraFromSidereal, signFromSidereal } from "@/features/sky/lib/fromLongitude";
import { NAKSHATRA_STRUCTURE } from "@/features/learn/nakshatra/structure";
import { NAKSHATRA_VIMSHOTTARI_LORDS } from "@/shared/i18n/labels/nakshatras";
import { TermLabel } from "@/shared/components/TermLabel";
import {
  DateTimeZoneForm,
  defaultDateTimeZone,
  selectedZonePlace,
  type DateTimeZoneValue,
} from "@/features/tools/shared/DateTimeZoneForm";

type MoonNakshatraViewProps = {
  children?: ReactNode;
};

export function MoonNakshatraView({ children }: MoonNakshatraViewProps) {
  const [form, setForm] = useState<DateTimeZoneValue>(defaultDateTimeZone);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    sidereal: number;
    tropical: number;
    ayanamsha: number;
  } | null>(null);

  const onSubmit = useCallback(async () => {
    const place = selectedZonePlace(form.timezone);
    if (!place) return;
    setPending(true);
    setError(null);
    try {
      const data = await getPlanetaryPositions({
        birth_date: form.date,
        birth_time: form.time.length === 5 ? `${form.time}:00` : form.time,
        place: { latitude: place.latitude, longitude: place.longitude },
      });
      setResult({
        sidereal: data.moon.sidereal,
        tropical: data.moon.tropical,
        ayanamsha: data.lahiri_ayanamsha,
      });
    } catch (err) {
      setResult(null);
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Moon position could not be calculated.",
      );
    } finally {
      setPending(false);
    }
  }, [form]);

  const mapped = result
    ? (() => {
        const { key, pada } = nakshatraFromSidereal(result.sidereal);
        const structure = NAKSHATRA_STRUCTURE[key];
        const lord = NAKSHATRA_VIMSHOTTARI_LORDS[key];
        return {
          key,
          pada,
          number: structure.number,
          lord,
          sign: signFromSidereal(result.sidereal),
          deg: degreeInSign(result.sidereal),
        };
      })()
    : null;

  return (
    <div className="flex flex-col gap-8">
      <DateTimeZoneForm
        value={form}
        pending={pending}
        submitLabel="Find Moon nakshatra"
        onChange={setForm}
        onSubmit={onSubmit}
      />
      {error ? (
        <p className="rounded-lg border border-error/40 bg-error/10 px-4 py-3 text-body-md text-error" role="alert">
          {error}
        </p>
      ) : null}
      {result && mapped ? (
        <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-5 sm:p-6" aria-live="polite">
          <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">Moon result</p>
          <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="font-mono text-label-sm text-on-surface-variant">Nakshatra</dt>
              <dd className="mt-1 text-title-md text-on-surface">
                {mapped.number}. <TermLabel type="nakshatra" value={mapped.key} />
              </dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm text-on-surface-variant">Pada</dt>
              <dd className="mt-1 font-mono text-title-md text-on-surface">{mapped.pada}</dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm text-on-surface-variant">Vimshottari lord</dt>
              <dd className="mt-1 text-title-md text-on-surface">
                <TermLabel type="planet" value={mapped.lord} />
              </dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm text-on-surface-variant">Sidereal sign</dt>
              <dd className="mt-1 text-title-md text-on-surface">
                <TermLabel type="sign" value={mapped.sign} /> {formatDms(mapped.deg)}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm text-on-surface-variant">Sidereal longitude</dt>
              <dd className="mt-1 font-mono text-title-md text-on-surface">
                {formatAbsoluteDms(result.sidereal)}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm text-on-surface-variant">Lahiri ayanamsha</dt>
              <dd className="mt-1 font-mono text-title-md text-on-surface">
                {formatAbsoluteDms(result.ayanamsha)}
              </dd>
            </div>
          </dl>
        </section>
      ) : null}
      {children}
    </div>
  );
}
