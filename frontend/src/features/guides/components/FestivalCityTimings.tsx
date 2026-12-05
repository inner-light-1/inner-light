// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { CardLink } from "@/features/content/components/CardLink";
import type { FestivalTimingFocus } from "@/features/guides/content/festivals2026";
import type { FestivalCityTiming } from "@/features/guides/lib/loadFestivalCityTimings";
import { MarkGlyph } from "@/features/discovery/Discovery";
import type { ExploreIconName } from "@/features/discovery/catalog";
import { formatCivilClock } from "@/features/panchang/lib/civilTime";
import { isIndexableAlmanacCity } from "@/lib/seo/indexPolicy";

type FestivalCityTimingsProps = {
  date: string;
  focus: FestivalTimingFocus;
  cities: readonly FestivalCityTiming[];
};

const FOCUS_LABEL: Record<FestivalTimingFocus, string> = {
  sunrise: "Local sunrise",
  sunset: "Local sunset",
  moonrise: "Local moonrise",
};

const FOCUS_ICON: Record<FestivalTimingFocus, ExploreIconName> = {
  sunrise: "sunrise",
  sunset: "sunset",
  moonrise: "moon",
};

function focusClock(row: FestivalCityTiming, focus: FestivalTimingFocus): string {
  return row[focus];
}

function TimingRow({
  icon,
  label,
  value,
  emphasized = false,
}: {
  icon: ExploreIconName;
  label: string;
  value: string;
  emphasized?: boolean;
}) {
  return (
    <div
      className={
        emphasized
          ? "flex items-start gap-2 rounded-sm border border-outline-variant bg-surface-container-low px-3 py-2"
          : "flex items-start gap-2"
      }
    >
      <MarkGlyph name={icon} size="sm" className={emphasized ? "mt-0.5 text-primary" : "mt-0.5 text-secondary"} />
      <div className="min-w-0">
        <p
          className={
            emphasized
              ? "font-mono text-label-sm uppercase tracking-wider text-primary"
              : "font-mono text-label-sm uppercase tracking-wider text-secondary"
          }
        >
          {label}
        </p>
        <p
          className={
            emphasized
              ? "mt-0.5 font-mono text-title-lg text-on-surface"
              : "mt-0.5 font-mono text-body-md text-on-surface"
          }
        >
          {value}
        </p>
      </div>
    </div>
  );
}

export function FestivalCityTimings({ date, focus, cities }: FestivalCityTimingsProps) {
  if (cities.length === 0) return null;

  // Prefer allowlisted (indexable) cities first; href is always the undated canonical.
  const ordered = [...cities].sort((a, b) => {
    const ai = isIndexableAlmanacCity(a.slug) ? 0 : 1;
    const bi = isIndexableAlmanacCity(b.slug) ? 0 : 1;
    return ai - bi;
  });

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="font-serif text-headline-md text-on-surface">
          Sunrise, sunset, and moonrise by city
        </h2>
        <p className="mt-2 text-body-md text-on-surface-variant">
          Inner Light panchang for each city civil date at its own coordinates. The sought window for
          this festival is {FOCUS_LABEL[focus].toLowerCase()}. The headline date above is Delhi; a
          city card notes when local observance falls on another civil day. Non-India cities show only
          local sunrise, sunset, and moonrise for that city.
        </p>
      </div>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {ordered.map((row) => (
          <li key={row.slug}>
            <CardLink
              href={`/panchang/${row.slug}`}
              className="flex flex-col gap-3 border border-outline-variant bg-surface-container-lowest p-4 shadow-sm hover:border-primary hover:bg-surface-container-low"
            >
              <div>
                <h3 className="font-serif text-title-lg text-on-surface">{row.name}</h3>
                <p className="text-body-sm text-on-surface-variant">{row.country}</p>
                {row.observedDateNote ? (
                  <p className="mt-1 font-mono text-label-sm text-primary">{row.observedDateNote}</p>
                ) : null}
                {row.notingTithiEndsBeforeMoonrise ? (
                  <p className="mt-1 text-body-sm text-on-surface-variant">
                    Chaturthi ends before moonrise here; using the Delhi civil date {date}.
                  </p>
                ) : null}
              </div>
              <TimingRow
                icon={FOCUS_ICON[focus]}
                label={FOCUS_LABEL[focus]}
                value={formatCivilClock(focusClock(row, focus))}
                emphasized
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {focus !== "sunrise" ? (
                  <TimingRow
                    icon="sunrise"
                    label="Sunrise"
                    value={formatCivilClock(row.sunrise)}
                  />
                ) : null}
                {focus !== "sunset" ? (
                  <TimingRow icon="sunset" label="Sunset" value={formatCivilClock(row.sunset)} />
                ) : null}
                {focus !== "moonrise" ? (
                  <TimingRow
                    icon="moon"
                    label="Moonrise"
                    value={formatCivilClock(row.moonrise)}
                  />
                ) : null}
                {row.nextSunrise ? (
                  <TimingRow
                    icon="sunrise"
                    label="Next sunrise"
                    value={formatCivilClock(row.nextSunrise)}
                  />
                ) : null}
              </div>
              <p className="mt-auto pt-1 text-body-sm text-primary group-hover:text-primary-container">
                Open panchang for {row.name}
              </p>
            </CardLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
