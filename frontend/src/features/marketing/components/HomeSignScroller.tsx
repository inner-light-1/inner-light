// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { ZodiacSignGlyph } from "@/features/chart/components/ZodiacSignGlyph";
import { SIGN_PROFILES } from "@/features/daily/signProfiles";
import { TROPICAL_SIGN_SLUGS, signKeyFromTropicalSlug } from "@/features/daily/signSlugs";
import { loadComposedDaily } from "@/features/horoscope/loadReading";
import { horoscopePath } from "@/features/horoscope/paths";
import { PendingNavLink } from "@/shared/components/PendingNavLink";
import { SIGNS } from "@/shared/i18n/labels";

const MONTH_SHORT: Record<string, string> = {
  January: "Jan",
  February: "Feb",
  March: "Mar",
  April: "Apr",
  May: "May",
  June: "Jun",
  July: "Jul",
  August: "Aug",
  September: "Sep",
  October: "Oct",
  November: "Nov",
  December: "Dec",
};

function shortDateRange(dates: string): string {
  let next = dates.replace(/[–—]/g, "-");
  for (const [full, short] of Object.entries(MONTH_SHORT)) {
    next = next.replace(new RegExp(full, "g"), short);
  }
  return next.replace(/\s*-\s*/g, " - ");
}

function elementKey(element: string): "fire" | "earth" | "air" | "water" {
  const lower = element.trim().toLowerCase();
  if (lower === "earth" || lower === "air" || lower === "water") return lower;
  return "fire";
}

/** 12 sign cards for the home page, each linking to the daily reading. */
export async function HomeSignScroller() {
  const readings = await Promise.all(
    TROPICAL_SIGN_SLUGS.map(async (slug) => {
      const reading = await loadComposedDaily(slug, "today");
      return { slug, headline: reading?.headline ?? "" };
    }),
  );

  return (
    <section aria-label="Today by sign" className="space-y-6">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2.5">
          <span className="section-rule" aria-hidden />
          <h2 className="font-headline-lg text-headline-lg text-ink-primary">Today by sign</h2>
        </div>
        <p className="font-body-md text-body-md text-ink-secondary">
          Open today reading for any tropical sun sign.
        </p>
      </div>
      <div className="sign-grid">
        {readings.map(({ slug, headline }) => {
          const key = signKeyFromTropicalSlug(slug);
          const name = key ? SIGNS[key].english : slug;
          const profile = SIGN_PROFILES[slug];
          return (
            <PendingNavLink
              key={slug}
              href={horoscopePath(slug)}
              showInlineLoader={false}
              className="sign-card"
              data-element={elementKey(profile.element)}
              aria-label={`${name} horoscope today`}
            >
              <div className="sign-card__top">
                <span className="sign-card__glyph" aria-hidden>
                  <ZodiacSignGlyph name={name} className="h-6 w-6" />
                </span>
                <div>
                  <div className="sign-card__name">{name}</div>
                  <span className="sign-card__dates">{shortDateRange(profile.dates)}</span>
                </div>
              </div>
              <p className="sign-card__line">{headline || "Open the full reading for today."}</p>
              <span className="sign-card__more">Read today →</span>
            </PendingNavLink>
          );
        })}
      </div>
    </section>
  );
}
