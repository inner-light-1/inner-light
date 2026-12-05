// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";

import {
  PlaceAutocomplete,
  type PlaceAutocompleteHandle,
} from "@/features/location/components/PlaceAutocomplete";
import { resolvePlaceOnSubmit } from "@/features/location/lib/resolvePlaceSubmit";
import { saveChartFormSession } from "@/features/chart/lib/parseBirthChartSearch";
import {
  chartChoiceHref,
  readChartChoice,
  subscribeChartChoice,
  writeChartChoice,
  type ChartChoice,
} from "@/features/marketing/lib/chartChoice";
import { BrandLoader } from "@/shared/components/BrandLoader";

const field =
  "w-full rounded-xl border border-border-hairline bg-surface-container-lowest px-3.5 py-2.5 font-label-data text-label-data text-ink-primary shadow-card outline-none focus:ring-1 focus:ring-primary";

type FieldErrors = {
  date?: string;
  time?: string;
  place?: string;
};

/**
 * Home hero chart card. Defaults to a tropical natal chart. The Vedic Kundli
 * is the other side of the toggle, and the last choice is remembered.
 */
export function HomeChartForm() {
  const router = useRouter();
  const choice = useSyncExternalStore(subscribeChartChoice, readChartChoice, () => "western" as ChartChoice);
  const [dateLang, setDateLang] = useState<string | undefined>(undefined);
  useEffect(() => {
    setDateLang(navigator.language);
  }, []);
  const placeRef = useRef<PlaceAutocompleteHandle>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [unknownTime, setUnknownTime] = useState(false);
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [timezone, setTimezone] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setErrors({});

    const resolved = resolvePlaceOnSubmit(
      { city, country, latitude, longitude, timezone },
      placeRef.current,
    );
    if (!resolved.ok) {
      setErrors({ place: "Choose a place from the list" });
      return;
    }

    const nextCity = resolved.place.city;
    const nextCountry = resolved.place.country;
    const nextLat = resolved.place.latitude;
    const nextLon = resolved.place.longitude;
    const nextTz = resolved.place.timezone ?? null;
    setCity(nextCity);
    setCountry(nextCountry);
    setLatitude(nextLat);
    setLongitude(nextLon);
    setTimezone(nextTz);

    const nextErrors: FieldErrors = {};
    if (!date) nextErrors.date = "Enter a birth date.";
    if (!unknownTime && !time) nextErrors.time = "Enter a birth time, or mark time as unknown.";
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const href = chartChoiceHref(choice);
    saveChartFormSession(href, {
      name: "",
      gender: "",
      date,
      time: unknownTime ? "" : time,
      unknownTime,
      city: nextCity.trim(),
      country: nextCountry.trim(),
      latitude: nextLat,
      longitude: nextLon,
      houseSystem: "W",
      ayanamsha: "lahiri",
    });

    setPending(true);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("il:nav-pending", { detail: { href } }),
      );
    }
    router.push(href);
  }

  return (
    <div className="il-card space-y-5 rounded-2xl p-6 shadow-card transition-shadow hover:shadow-card-hover sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <span className="font-label-caps text-label-caps font-semibold uppercase tracking-widest text-ink-primary">
          {choice === "western" ? "Western natal chart" : "Vedic Birth Chart (Kundli)"}
        </span>
        <div className="inline-flex rounded-lg bg-surface-container-low p-0.5" role="group" aria-label="Chart system">
          {(
            [
              ["western", "Western"],
              ["vedic", "Vedic"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={choice === value}
              onClick={() => writeChartChoice(value)}
              className={
                choice === value
                  ? "rounded-md bg-surface-container-lowest px-3 py-1 font-label-data text-[12px] font-semibold text-ink-primary shadow-card"
                  : "rounded-md px-3 py-1 font-label-data text-[12px] text-ink-muted"
              }
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="font-body-sm text-body-sm text-ink-secondary">
        {choice === "western"
          ? unknownTime
            ? "Tropical Sun and Moon. Rising sign and houses need a clock time."
            : "Tropical Sun, Moon, and rising sign. A clock time is required for the rising sign and houses."
          : unknownTime
            ? "Sidereal Kundli from date and place. Lagna and houses need a clock time."
            : "Sidereal Kundli from the same kind of birth details. A clock time is required for Lagna and houses."}
      </p>
      <form
        onSubmit={onSubmit}
        className="home-chart-form space-y-4"
        aria-label={choice === "western" ? "Calculate your Western natal chart" : "Calculate your Vedic Birth Chart (Kundli)"}
        noValidate
      >
        <label className="block space-y-1.5">
          Birth date
          <input
            type="date"
            name="date"
            lang={dateLang}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={field}
            aria-invalid={Boolean(errors.date)}
            required
          />
          {errors.date ? <span className="text-[13px] text-error">{errors.date}</span> : null}
        </label>

        <label className="block space-y-1.5">
          Birth time
          <input
            type="time"
            name="time"
            inputMode="numeric"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className={field}
            disabled={unknownTime}
            aria-invalid={Boolean(errors.time)}
          />
          {errors.time ? <span className="text-[13px] text-error">{errors.time}</span> : null}
        </label>

        <label className="inline-flex items-center gap-2.5 pt-0.5 font-body-sm text-body-sm text-ink-secondary">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            checked={unknownTime}
            onChange={(e) => {
              setUnknownTime(e.target.checked);
              if (e.target.checked) setTime("");
            }}
          />
          Time unknown
        </label>

        <div className="space-y-1.5 pt-1">
          <PlaceAutocomplete
            city={city}
            country={country}
            onChange={(place) => {
              setCity(place.city);
              setCountry(place.country);
              setLatitude(place.latitude ?? null);
              setLongitude(place.longitude ?? null);
              setTimezone(place.timezone ?? null);
              setErrors((prev) => ({ ...prev, place: undefined }));
            }}
            label="Birth place"
            skipLastPlacePrefill
            ref={placeRef}
            labelClassName="mb-1.5 block font-label-caps text-label-caps uppercase tracking-wider text-ink-secondary"
            inputClassName={`${field} pl-10`}
          />
          {latitude != null && longitude != null ? (
            <p className="font-label-data text-[12px] text-ink-muted">
              {latitude.toFixed(4)}, {longitude.toFixed(4)}
              {timezone ? ` · ${timezone}` : ""}
            </p>
          ) : (
            <p className="font-body-sm text-[12px] leading-relaxed text-ink-muted">
              Pick a place from the list to confirm coordinates.
            </p>
          )}
          {errors.place ? (
            <span className="text-[13px] text-error" role="alert">
              {errors.place}
            </span>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 font-body-sm text-body-sm font-semibold tracking-wide text-on-primary shadow-card transition-colors hover:bg-[var(--il-accent-dark)] disabled:opacity-70"
        >
          {pending ? <BrandLoader size="inline" label="Opening chart" /> : null}
          {pending ? "Opening chart" : "Calculate my chart"}
        </button>
      </form>
      <div className="pt-2 text-center">
        <span className="font-label-data text-[11px] tracking-tight text-ink-muted">
          Calculated with the Swiss Ephemeris. No signup needed.
        </span>
      </div>
    </div>
  );
}
