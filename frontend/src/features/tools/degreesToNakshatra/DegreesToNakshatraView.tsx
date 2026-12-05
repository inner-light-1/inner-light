// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useMemo, useState, type ReactNode } from "react";

import { SIGN_KEYS, SIGNS, type SignKey } from "@/shared/i18n/labels";
import { formatAbsoluteDms, formatDms } from "@/features/chart/lib/formatDegree";
import { TermLabel } from "@/shared/components/TermLabel";
import {
  convertLongitudeToNakshatra,
  dmsToDecimal,
  signPlusDmsToLongitude,
} from "@/features/tools/degreesToNakshatra/convert";

type Mode = "absolute" | "sign";

function NumberField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <label className="flex flex-col gap-1.5" htmlFor={id}>
      <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
        {label}
      </span>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-body-md text-on-surface"
      />
    </label>
  );
}

type DegreesToNakshatraViewProps = {
  children?: ReactNode;
};

export function DegreesToNakshatraView({ children }: DegreesToNakshatraViewProps) {
  const [mode, setMode] = useState<Mode>("sign");
  const [sign, setSign] = useState<SignKey>("mesha");
  const [deg, setDeg] = useState("14");
  const [min, setMin] = useState("53");
  const [sec, setSec] = useState("11");
  const [absDeg, setAbsDeg] = useState("14");
  const [absMin, setAbsMin] = useState("53");
  const [absSec, setAbsSec] = useState("11");

  const result = useMemo(() => {
    const rawD = mode === "sign" ? deg : absDeg;
    const rawM = mode === "sign" ? min : absMin;
    const rawS = mode === "sign" ? sec : absSec;
    if (![rawD, rawM, rawS].every((value) => value.trim() !== "")) return null;
    const d = Number(rawD);
    const m = Number(rawM);
    const s = Number(rawS);
    if (![d, m, s].every((n) => Number.isFinite(n))) return null;
    if (m < 0 || m >= 60 || s < 0 || s >= 60) return null;
    if (mode === "sign") {
      if (!Number.isInteger(d) || d < 0 || d >= 30) return null;
      const within = dmsToDecimal(d, m, s);
      if (within >= 30) return null;
      const longitude = signPlusDmsToLongitude(sign, d, m, s);
      return convertLongitudeToNakshatra(longitude);
    }
    if (!Number.isInteger(d) || d < 0 || d >= 360) return null;
    return convertLongitudeToNakshatra(dmsToDecimal(d, m, s));
  }, [mode, sign, deg, min, sec, absDeg, absMin, absSec]);

  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-xl bg-surface-container-low p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Input mode">
          {(
            [
              { id: "sign", label: "Sign + DMS" },
              { id: "absolute", label: "Absolute longitude" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => setMode(tab.id)}
              className={
                mode === tab.id
                  ? "rounded-lg bg-primary px-3 py-1.5 font-mono text-label-sm text-on-primary"
                  : "rounded-lg bg-surface-container-lowest px-3 py-1.5 font-mono text-label-sm text-on-surface"
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {mode === "sign" ? (
            <label className="col-span-2 flex flex-col gap-1.5 sm:col-span-1" htmlFor="nak-sign">
              <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                Sign (rashi)
              </span>
              <select
                id="nak-sign"
                value={sign}
                onChange={(event) => setSign(event.target.value as SignKey)}
                className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-body-md text-on-surface"
              >
                {SIGN_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {SIGNS[key].english} ({SIGNS[key].transliteration})
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <NumberField
            id="nak-deg"
            label={mode === "sign" ? "Degrees (0–29)" : "Degrees (0–359)"}
            value={mode === "sign" ? deg : absDeg}
            onChange={mode === "sign" ? setDeg : setAbsDeg}
            min={0}
            max={mode === "sign" ? 29 : 359}
          />
          <NumberField
            id="nak-min"
            label="Minutes"
            value={mode === "sign" ? min : absMin}
            onChange={mode === "sign" ? setMin : setAbsMin}
            min={0}
            max={59}
          />
          <NumberField
            id="nak-sec"
            label="Seconds"
            value={mode === "sign" ? sec : absSec}
            onChange={mode === "sign" ? setSec : setAbsSec}
            min={0}
            max={59}
            step={0.1}
          />
        </div>
      </section>

      {result ? (
        <section
          className="rounded-xl border border-outline-variant bg-surface-container-lowest p-5 sm:p-6"
          aria-live="polite"
        >
          <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">Result</p>
          <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="font-mono text-label-sm text-on-surface-variant">Sidereal longitude</dt>
              <dd className="mt-1 font-mono text-title-md text-on-surface">
                {formatAbsoluteDms(result.longitude)}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm text-on-surface-variant">Sign</dt>
              <dd className="mt-1 text-title-md text-on-surface">
                <TermLabel type="sign" value={result.sign} /> {formatDms(result.degreeInSign)}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm text-on-surface-variant">Nakshatra</dt>
              <dd className="mt-1 text-title-md text-on-surface">
                {result.nakshatraNumber}. <TermLabel type="nakshatra" value={result.nakshatraKey} />
              </dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm text-on-surface-variant">Pada</dt>
              <dd className="mt-1 font-mono text-title-md text-on-surface">{result.pada}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-mono text-label-sm text-on-surface-variant">Vimshottari lord</dt>
              <dd className="mt-1 text-title-md text-on-surface">
                <TermLabel type="planet" value={result.lordKey} />
              </dd>
            </div>
          </dl>
          <p className="mt-4 font-mono text-label-sm text-on-surface-variant">
            Offset in nakshatra {formatDms(result.offsetInNakshatra)} · span{" "}
            {formatDms(result.spanDeg)} · pada span {formatDms(result.padaSpanDeg)}
          </p>
        </section>
      ) : (
        <p className="text-body-md text-on-surface-variant">
          Enter valid degrees, minutes (0–59), and seconds (0–59). For sign mode, degrees must be
          under 30.
        </p>
      )}

      {children}
    </div>
  );
}
