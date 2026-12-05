// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { mercuryScorpioBannerForDate } from "@/features/horoscope/mercuryBannerCopy";

type MercuryScorpioBannerProps = {
  date: string;
};

/** Shown on daily horoscope pages during the Oct-Nov 2026 Mercury-in-Scorpio window. */
export function MercuryScorpioBanner({ date }: MercuryScorpioBannerProps) {
  const phase = mercuryScorpioBannerForDate(date);
  if (!phase) return null;

  return (
    <aside
      className="rounded-lg border border-primary/40 bg-primary/5 px-4 py-3 text-[16px] leading-relaxed text-on-surface"
      role="note"
    >
      <p>
        {phase.message}{" "}
        <Link href={phase.href} className="font-medium text-primary underline-offset-2 hover:underline">
          What it means for your sign
        </Link>
        .
      </p>
    </aside>
  );
}
