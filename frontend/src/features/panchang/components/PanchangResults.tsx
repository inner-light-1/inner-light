// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";
import type { PanchangResult } from "@/shared/api/types";

import { TermLabel } from "@/shared/components/TermLabel";
import { formatCoordinates } from "@/features/location/lib/formatCoordinates";
import { PanchangChoghadiya } from "@/features/panchang/components/PanchangChoghadiya";
import { PanchangDayStory } from "@/features/panchang/components/PanchangDayStory";
import type { PanchangFormValue } from "@/features/panchang/components/PanchangForm";
import { PanchangLimbsGrid } from "@/features/panchang/components/PanchangLimbsGrid";
import { PanchangTransit } from "@/features/panchang/components/PanchangTransit";
import { PanchangWindows } from "@/features/panchang/components/PanchangWindows";
import { formatIsoDate } from "@/features/panchang/lib/civilTime";
import { findAlmanacCityByPlace } from "@/shared/config/cities";

type PanchangResultsProps = {
  snapshot: PanchangFormValue;
  data: PanchangResult;
  variant?: "full" | "rahu-kaal" | "abhijit-muhurta";
  hidePageHeading?: boolean;
};

export function PanchangResults({
  snapshot,
  data,
  variant = "full",
  hidePageHeading = false,
}: PanchangResultsProps) {
  const place = [snapshot.city, snapshot.country].filter(Boolean).join(", ");
  const citySlug = findAlmanacCityByPlace(snapshot.city, snapshot.country)?.slug;
  const focused = variant !== "full";
  const title =
    variant === "rahu-kaal"
      ? "Rahu Kaal"
      : variant === "abhijit-muhurta"
        ? "Abhijit Muhurta"
        : "Panchang";

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
          {focused ? "Almanac" : "Almanac / Daily panchang"}
        </p>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            {focused || hidePageHeading ? null : (
              <h1 className="font-serif text-display-lg text-on-surface">{title}</h1>
            )}
            <p className={`font-serif text-headline-sm text-on-surface-variant ${focused ? "" : "mt-2"}`}>
              <TermLabel type="tithi" value={data.tithi.name} />
              <span className="text-on-surface-variant"> · </span>
              <TermLabel type="vaara" value={data.vaara.name} />
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="border border-outline-variant bg-surface-container-lowest px-3 py-2">
              <span className="block font-mono text-label-sm uppercase tracking-wider text-secondary">
                Date
              </span>
              <span className="font-mono text-body-md text-on-surface">{formatIsoDate(data.date)}</span>
            </div>
            <div className="border border-outline-variant bg-surface-container-lowest px-3 py-2">
              <span className="block font-mono text-label-sm uppercase tracking-wider text-secondary">
                Place
              </span>
              <span className="font-mono text-body-md text-on-surface">{place}</span>
            </div>
            <div className="border border-outline-variant bg-surface-container-lowest px-3 py-2">
              <span className="block font-mono text-label-sm uppercase tracking-wider text-secondary">
                Timezone
              </span>
              <span className="font-mono text-body-md text-on-surface">{data.timezone}</span>
            </div>
            <div className="border border-outline-variant bg-surface-container-lowest px-3 py-2">
              <span className="block font-mono text-label-sm uppercase tracking-wider text-secondary">
                Coordinates
              </span>
              <span className="font-mono text-body-md text-on-surface">
                {formatCoordinates(data.latitude, data.longitude)}
              </span>
            </div>
          </div>
        </div>
      </header>

      {focused ? null : <PanchangTransit panchang={data} />}

      {focused ? null : (
        <PanchangLimbsGrid
          limbs={{
            tithi: data.tithi,
            vaara: data.vaara,
            nakshatra: data.nakshatra,
            yoga: data.yoga,
            karana: data.karana,
          }}
        />
      )}

      {focused ? null : <PanchangDayStory data={data} citySlug={citySlug} />}

      <PanchangWindows
        date={data.date}
        timezone={data.timezone}
        windows={{
          rahu_kaal: data.rahu_kaal,
          yamaganda: data.yamaganda,
          gulika: data.gulika,
          abhijit_muhurta: data.abhijit_muhurta,
        }}
        kinds={
          variant === "rahu-kaal"
            ? ["rahu_kaal"]
            : variant === "abhijit-muhurta"
              ? ["abhijit_muhurta"]
              : undefined
        }
      />

      {focused ? null : <PanchangChoghadiya periods={data.choghadiya} />}

      {focused ? (
        <p className="text-body-md">
          <Link href="/panchang" className="text-primary hover:text-primary-container">
            Looking for the full Panchang? →
          </Link>
        </p>
      ) : null}
    </div>
  );
}
