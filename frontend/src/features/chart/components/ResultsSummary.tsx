// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

import { formatCoordinates } from "@/features/location/lib/formatCoordinates";

import { SignName } from "@/features/chart/components/PlanetDisplay";
import type { BirthFormValue } from "@/features/chart/components/BirthChartForm";
import type { ChartPlanet } from "@/features/chart/components/ChartRenderer.types";
import { NakshatraLink } from "@/features/learn/nakshatra/NakshatraLink";

const GENDER_LABEL: Record<Exclude<BirthFormValue["gender"], "">, string> = {
  female: "Female",
  male: "Male",
  other: "Other",
};

function formatBirthDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatBirthTime(form: BirthFormValue): string {
  if (form.unknownTime) return "Unknown";
  return form.time || "Unknown";
}

function formatPlace(form: BirthFormValue): string {
  const place = [form.city, form.country].filter(Boolean).join(", ");
  if (form.latitude != null && form.longitude != null) {
    return `${place} (${formatCoordinates(form.latitude, form.longitude)})`;
  }
  return place;
}

type SummaryRow = {
  key: string;
  label: ReactNode;
  value: ReactNode;
};

type ResultsSummaryProps = {
  snapshot: BirthFormValue;
  moon: ChartPlanet | undefined;
  vedic: boolean;
  onChangeDetails: () => void;
  heading?: string;
};

export function ResultsSummary({
  snapshot,
  moon,
  vedic,
  onChangeDetails,
  heading,
}: ResultsSummaryProps) {
  const rows: SummaryRow[] = [];

  if (snapshot.name.trim()) {
    rows.push({ key: "name", label: "Name", value: snapshot.name.trim() });
  }
  if (snapshot.gender) {
    rows.push({ key: "gender", label: "Gender", value: GENDER_LABEL[snapshot.gender] });
  }
  rows.push({ key: "date", label: "Birth date", value: formatBirthDate(snapshot.date) });
  rows.push({ key: "time", label: "Birth time", value: formatBirthTime(snapshot) });
  rows.push({ key: "place", label: "Birth place", value: formatPlace(snapshot) });

  if (vedic && moon?.nakshatra) {
    rows.push({
      key: "nakshatra",
      label: "Nakshatra",
      value: <NakshatraLink value={moon.nakshatra} />,
    });
  }
  if (moon?.sign) {
    rows.push({
      key: "rasi",
      label: vedic ? "Moon sign (Rashi)" : "Moon sign",
      value: <SignName name={moon.sign} vedic={vedic} />,
    });
  }
  if (vedic) {
    rows.push({
      key: "ayanamsha",
      label: "Ayanamsha",
      value: snapshot.ayanamsha === "lahiri" ? "Lahiri" : snapshot.ayanamsha,
    });
  }

  return (
    <section className="border border-outline-variant bg-surface-container-low">
      <div className="flex flex-col gap-3 border-b border-outline-variant px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-headline-md text-on-surface">
            {heading ??
              (snapshot.name.trim()
                ? `${snapshot.name.trim()}'s ${vedic ? "Vedic Birth Chart (Kundli)" : "Natal Chart"}`
                : vedic
                  ? "Your Vedic Birth Chart (Kundli)"
                  : "Your Natal Chart")}
          </h1>
          <p className="mt-1 text-body-md text-on-surface-variant">
            Born {formatBirthDate(snapshot.date)} at {formatBirthTime(snapshot)} in {formatPlace(snapshot)}
          </p>
        </div>
        <button
          type="button"
          onClick={onChangeDetails}
          className="shrink-0 border border-outline-variant bg-surface-container-lowest px-4 py-2 text-label-sm text-primary hover:bg-surface-container-high"
        >
          Change Birth Details
        </button>
      </div>
      <table className="w-full border-collapse text-left">
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b border-outline-variant last:border-b-0">
              <th className="w-40 px-6 py-2.5 align-top font-mono text-label-sm uppercase tracking-wider text-secondary sm:w-56">
                {row.label}
              </th>
              <td className="px-6 py-2.5 text-body-md text-on-surface">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
