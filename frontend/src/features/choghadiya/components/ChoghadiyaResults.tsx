// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ChoghadiyaPeriod } from "@/shared/api/types";

import { TermLabel } from "@/shared/components/TermLabel";

import { MarkIcon } from "@/features/discovery/Discovery";
import { ChoghadiyaLive } from "@/features/choghadiya/components/ChoghadiyaLive";
import { QUALITY_LEGEND, qualityLabel, qualitySurfaceClass } from "@/features/choghadiya/lib/quality";
import type { PanchangFormValue } from "@/features/panchang/components/PanchangForm";
import { formatIsoDate } from "@/features/panchang/lib/civilTime";

type ChoghadiyaResultsProps = {
  snapshot: PanchangFormValue;
  periods: ChoghadiyaPeriod[];
  hidePageHeading?: boolean;
};

export function ChoghadiyaResults({
  snapshot,
  periods,
  hidePageHeading = false,
}: ChoghadiyaResultsProps) {
  const place = [snapshot.city, snapshot.country].filter(Boolean).join(", ");

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
          Almanac / Choghadiya
        </p>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            {hidePageHeading ? null : (
              <h1 className="flex items-center gap-3 font-serif text-display-lg text-on-surface">
                <MarkIcon name="clock" size="lg" />
                Choghadiya
              </h1>
            )}
            <p className="mt-2 text-body-md text-on-surface-variant">
              Eight daytime and eight nighttime watches for this date and place, named in the
              traditional muhurta system and timed from local sunrise and sunset.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="border border-outline-variant bg-surface-container-lowest px-3 py-2">
              <span className="block font-mono text-label-sm uppercase tracking-wider text-secondary">
                Date
              </span>
              <span className="font-mono text-body-md text-on-surface">
                {formatIsoDate(snapshot.date)}
              </span>
            </div>
            <div className="border border-outline-variant bg-surface-container-lowest px-3 py-2">
              <span className="block font-mono text-label-sm uppercase tracking-wider text-secondary">
                Place
              </span>
              <span className="font-mono text-body-md text-on-surface">{place}</span>
            </div>
          </div>
        </div>
      </header>

      <section aria-label="Quality key" className="flex flex-col gap-3">
        <h2 className="font-serif text-headline-sm text-on-surface">The seven names</h2>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-7">
          {QUALITY_LEGEND.map((item) => (
            <div
              key={item.name}
              className="flex flex-col gap-1 border border-outline-variant bg-surface-container-lowest p-3"
            >
              <span className={`inline-flex w-fit px-2 py-1 font-mono text-label-sm ${qualitySurfaceClass(item.quality)}`}>
                <TermLabel type="choghadiya" value={item.name} />
              </span>
              <span className="text-body-sm text-on-surface-variant">{qualityLabel(item.quality)}</span>
            </div>
          ))}
        </div>
      </section>

      <ChoghadiyaLive periods={periods} date={snapshot.date} />

      <section className="flex max-w-3xl flex-col gap-3 border-t border-outline-variant pt-8">
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
          How to read this table
        </p>
        <h2 className="font-serif text-headline-md text-on-surface">
          Day from sunrise, night from sunset
        </h2>
        <p className="text-body-md text-on-surface-variant">
          The day column is daylight cut into eight equal parts between local sunrise and sunset.
          The night column is the eight equal parts between sunset and the next sunrise. Each
          weekday begins with a different name, then the seven names cycle; night starts from a
          different name than day. Use the table to see which named watch covers the clock time
          you have in mind. The colors group Amrit, Shubh, and Labh as favorable;
          Rog, Kaal, and Udveg as caution; Chal as mixed. That grouping is part of the electional
          system, not a separate calculation.
        </p>
      </section>
    </div>
  );
}
