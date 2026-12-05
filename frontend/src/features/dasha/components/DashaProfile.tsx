// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import type { BirthFormValue } from "@/features/chart/components/BirthDetailsFields";
import { degreeWithinSign, formatDegreeInSign } from "@/features/chart/lib/formatDegree";
import type { CurrentDasha } from "@/features/chart/lib/currentDasha";
import { formatIsoDate } from "@/features/panchang/lib/civilTime";
import { TermLabel } from "@/shared/components/TermLabel";
import type { GrahaPosition } from "@/shared/api/types";
import { NakshatraLink } from "@/features/learn/nakshatra/NakshatraLink";

import { DashaLord } from "@/features/dasha/components/DashaLord";
import {
  birthBalance,
  chronologicalAge,
  formatYmd,
  parseBirthInstant,
} from "@/features/dasha/lib/dashaDisplay";

type DashaProfileProps = {
  form: BirthFormValue;
  moon: GrahaPosition | undefined;
  current: CurrentDasha | null;
  firstPeriod?: Parameters<typeof birthBalance>[0];
};

export function DashaProfile({ form, moon, current, firstPeriod }: DashaProfileProps) {
  const birthAt = parseBirthInstant(form.date, form.time);
  const balance = firstPeriod && birthAt ? birthBalance(firstPeriod, birthAt) : null;
  const age = birthAt ? chronologicalAge(birthAt) : null;
  const moonDegree =
    moon != null ? formatDegreeInSign(degreeWithinSign(moon.longitude, moon.degree)) : null;
  const place = [form.city.trim(), form.country.trim()].filter(Boolean).join(", ");

  return (
    <section className="grid grid-cols-1 gap-4 border border-outline-variant bg-surface-container-lowest p-4 sm:grid-cols-2 lg:grid-cols-4 sm:p-6">
      <div className="flex flex-col gap-1 border-l-2 border-primary pl-3">
        <span className="font-mono text-label-sm uppercase tracking-wider text-secondary">
          Native
        </span>
        <span className="font-serif text-title-lg text-on-surface">
          {form.name.trim() || "Unnamed"}
        </span>
        <span className="font-mono text-body-sm text-on-surface-variant">
          {form.date ? formatIsoDate(form.date) : "—"}
          {form.time ? ` · ${form.time}` : ""}
          {place ? ` · ${place}` : ""}
        </span>
        {age ? (
          <span className="font-mono text-label-sm text-on-surface-variant">
            Age {formatYmd(age)}
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-1 border-l-2 border-outline-variant pl-3">
        <span className="font-mono text-label-sm uppercase tracking-wider text-secondary">
          Natal Moon
        </span>
        {moon ? (
          <>
            <span className="font-mono text-body-md text-on-surface">
              {moonDegree} <TermLabel type="sign" value={moon.sign} />
            </span>
            <span className="text-body-sm text-on-surface-variant">
              {moon.nakshatra ? <NakshatraLink value={moon.nakshatra} /> : "Nakshatra pending"}
              {moon.pada != null ? ` · Pada ${moon.pada}` : ""}
              {moon.nakshatra_lord ? (
                <>
                  {" "}
                  · lord <TermLabel type="planet" value={moon.nakshatra_lord} />
                </>
              ) : null}
            </span>
          </>
        ) : (
          <span className="text-body-sm text-on-surface-variant">
            Moon position loads with the Kundli for this birth.
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1 border-l-2 border-outline-variant pl-3">
        <span className="font-mono text-label-sm uppercase tracking-wider text-secondary">
          Balance at birth
        </span>
        {firstPeriod ? (
          <>
            <span className="font-mono text-body-md text-on-surface">
              <DashaLord lord={firstPeriod.lord} />
            </span>
            <span className="text-body-sm text-on-surface-variant">
              {balance
                ? `${formatYmd(balance.remaining)} remaining · ${formatYmd(balance.elapsed)} elapsed`
                : "Opening period starts at birth."}
            </span>
          </>
        ) : (
          <span className="text-body-sm text-on-surface-variant">Not in this response.</span>
        )}
      </div>

      <div className="flex flex-col gap-1 border-l-2 border-primary pl-3">
        <span className="font-mono text-label-sm uppercase tracking-wider text-primary">
          Current periods
        </span>
        {current ? (
          <>
            <span className="font-mono text-body-md text-on-surface">
              <TermLabel type="planet" value={current.mahadasha.lord} />
              {current.antardasha ? (
                <>
                  {" — "}
                  <TermLabel type="planet" value={current.antardasha.lord} />
                </>
              ) : null}
              {current.pratyantardasha ? (
                <>
                  {" — "}
                  <TermLabel type="planet" value={current.pratyantardasha.lord} />
                </>
              ) : null}
            </span>
            <span className="font-mono text-label-sm text-on-surface-variant">
              <TermLabel type="term" value="mahadasha" />
              {current.antardasha ? (
                <>
                  {" / "}
                  <TermLabel type="term" value="antardasha" />
                </>
              ) : null}
              {current.pratyantardasha ? (
                <>
                  {" / "}
                  <TermLabel type="term" value="pratyantardasha" />
                </>
              ) : null}
            </span>
          </>
        ) : (
          <span className="text-body-sm text-on-surface-variant">
            No period contains today. The sequence still lists every Mahadasha below.
          </span>
        )}
        <Link href="/astrology/birth-chart" className="mt-1 text-label-sm text-primary hover:text-primary-container">
          Open this Vedic Birth Chart (Kundli)
        </Link>
      </div>
    </section>
  );
}
