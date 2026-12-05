// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import type { PanchangResult } from "@/shared/api/types";

import { englishLabel } from "@/shared/i18n/labels";

import {
  karanaNote,
  nakshatraNote,
  tithiNote,
  yogaNote,
} from "@/features/panchang/lib/limbNotes";
import { tithiFestivalSentence } from "@/features/panchang/lib/tithiFestivalSentence";

type PanchangDayStoryProps = {
  data: PanchangResult;
  citySlug?: string;
};

export function PanchangDayStory({ data, citySlug }: PanchangDayStoryProps) {
  const tithi = englishLabel("tithi", data.tithi.name);
  const nakshatra = englishLabel("nakshatra", data.nakshatra.name);
  const yoga = englishLabel("yoga", data.yoga.name);
  const karana = englishLabel("karana", data.karana.name);
  const vara = englishLabel("vaara", data.vaara.name);
  const festivalLine = tithiFestivalSentence({
    date: data.date,
    tithiIndex: data.tithi.index,
    tithiName: data.tithi.name,
    citySlug,
  });

  return (
    <section className="max-w-3xl">
      <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
        How to read this day
      </p>
      <h2 className="mt-1 font-serif text-headline-md text-on-surface">The story of the day</h2>
      <div className="mt-4 flex flex-col gap-4 text-body-md text-on-surface-variant">
        <p>
          At sunrise the Tithi is {tithi}. {tithiNote(data.tithi.name)}
          {festivalLine ? ` ${festivalLine}` : ""}{" "}
          <Link href="/learn/tithi" className="text-primary hover:text-primary-container">
            What is Tithi?
          </Link>
        </p>
        <p>
          The weekday is {vara}. Vara is the ordinary week, counted here in the Panchang five
          limbs alongside the lunar day.{" "}
          <Link href="/learn/panchang" className="text-primary hover:text-primary-container">
            What is Panchang?
          </Link>
        </p>
        <p>
          The Moon is in {nakshatra}. {nakshatraNote(data.nakshatra.name)}{" "}
          <Link href="/learn/nakshatras" className="text-primary hover:text-primary-container">
            About Nakshatra
          </Link>
        </p>
        <p>
          Yoga is {yoga}. {yogaNote(data.yoga.name)}{" "}
          <Link href="/learn/yoga" className="text-primary hover:text-primary-container">
            What is Yoga in Panchang?
          </Link>
        </p>
        <p>
          Karana is {karana}. {karanaNote(data.karana.name)}{" "}
          <Link href="/learn/karana" className="text-primary hover:text-primary-container">
            What is Karana?
          </Link>
        </p>
      </div>
    </section>
  );
}
