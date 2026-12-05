// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useCallback, useState, type ReactNode } from "react";

import { ApiError, getPlanetaryPositions } from "@/shared/api/client";
import { formatAbsoluteDms, formatDms } from "@/features/chart/lib/formatDegree";
import { degreeInSign, nakshatraFromSidereal, signFromSidereal } from "@/features/sky/lib/fromLongitude";
import { DataTable } from "@/shared/components/DataTable";
import { TermLabel } from "@/shared/components/TermLabel";
import {
  DateTimeZoneForm,
  defaultDateTimeZone,
  selectedZonePlace,
  type DateTimeZoneValue,
} from "@/features/tools/shared/DateTimeZoneForm";

type SiderealSunMoonViewProps = {
  children?: ReactNode;
};

type BodyRow = {
  name: string;
  sidereal: number;
  tropical: number;
};

export function SiderealSunMoonView({ children }: SiderealSunMoonViewProps) {
  const [form, setForm] = useState<DateTimeZoneValue>(defaultDateTimeZone);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ayanamsha, setAyanamsha] = useState<number | null>(null);
  const [bodies, setBodies] = useState<BodyRow[] | null>(null);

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
      setAyanamsha(data.lahiri_ayanamsha);
      setBodies([
        { name: "Sun", sidereal: data.sun.sidereal, tropical: data.sun.tropical },
        { name: "Moon", sidereal: data.moon.sidereal, tropical: data.moon.tropical },
      ]);
    } catch (err) {
      setBodies(null);
      setAyanamsha(null);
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
  }, [form]);

  return (
    <div className="flex flex-col gap-8">
      <DateTimeZoneForm
        value={form}
        pending={pending}
        submitLabel="Show Sun and Moon"
        onChange={setForm}
        onSubmit={onSubmit}
      />
      {error ? (
        <p className="rounded-lg border border-error/40 bg-error/10 px-4 py-3 text-body-md text-error" role="alert">
          {error}
        </p>
      ) : null}
      {bodies && ayanamsha != null ? (
        <DataTable
          aria-label="Sidereal Sun and Moon positions"
          footer={
            <span className="font-mono text-label-sm text-secondary">
              Lahiri ayanamsha {formatAbsoluteDms(ayanamsha)}
            </span>
          }
        >
          <table>
            <thead>
              <tr>
                <th scope="col">Body</th>
                <th scope="col">Sidereal sign</th>
                <th scope="col">Degree in sign</th>
                <th scope="col">Sidereal longitude</th>
                <th scope="col">Nakshatra</th>
                <th scope="col" className="text-center">
                  Pada
                </th>
              </tr>
            </thead>
            <tbody>
              {bodies.map((body) => {
                const sign = signFromSidereal(body.sidereal);
                const { key, pada } = nakshatraFromSidereal(body.sidereal);
                return (
                  <tr key={body.name}>
                    <td>{body.name}</td>
                    <td>
                      <TermLabel type="sign" value={sign} />
                    </td>
                    <td className="font-mono tabular-nums">{formatDms(degreeInSign(body.sidereal))}</td>
                    <td className="font-mono tabular-nums">{formatAbsoluteDms(body.sidereal)}</td>
                    <td>
                      <TermLabel type="nakshatra" value={key} />
                    </td>
                    <td className="text-center font-mono tabular-nums">{pada}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </DataTable>
      ) : null}
      {children}
    </div>
  );
}
