// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { ExploreSignNav, MarkIcon, ZodiacStrip } from "@/features/discovery/Discovery";
import { signKeyFromTropicalSlug, type TropicalSignSlug } from "@/features/daily/signSlugs";
import type { HoroscopeGuide, HoroscopePeriod } from "@/features/horoscope/dates";
import { PERIOD_NAV, horoscopePath } from "@/features/horoscope/paths";
import type { ExploreIconName } from "@/features/discovery/catalog";
import { PendingNavLink } from "@/shared/components/PendingNavLink";
import { SIGNS } from "@/shared/i18n/labels";

export function englishSignName(slug: TropicalSignSlug): string {
  const key = signKeyFromTropicalSlug(slug);
  return key ? SIGNS[key].english : slug;
}

export function SignSwitcher({
  slug,
  section,
}: {
  slug: TropicalSignSlug;
  section?: HoroscopePeriod | HoroscopeGuide;
}) {
  return <ZodiacStrip slug={slug} section={section} />;
}

const PERIOD_ICON: Record<HoroscopePeriod, ExploreIconName> = {
  yesterday: "calendar",
  today: "sun",
  tomorrow: "sun",
  weekly: "calendar",
  monthly: "calendar",
};

export function PeriodNav({ slug, current }: { slug: TropicalSignSlug; current: HoroscopePeriod }) {
  return (
    <nav aria-label="Horoscope period" className="period-tabs flex w-full gap-1 overflow-x-auto bg-surface-container-high p-1">
      {PERIOD_NAV.map((item) => {
        // Yesterday/tomorrow → bare sign URL (no /yesterday|/tomorrow redirect hop).
        const href = horoscopePath(slug, item.section);
        const active = item.section === current;
        return (
          <PendingNavLink
            key={item.section}
            href={href}
            aria-current={active ? "page" : undefined}
            className={
              active
                ? "inline-flex min-h-11 shrink-0 items-center gap-1.5 bg-surface-container-lowest px-3 py-2 text-label-sm text-primary transition-[background-color,color,transform] duration-200"
                : "inline-flex min-h-11 shrink-0 items-center gap-1.5 px-3 py-2 text-label-sm text-on-surface-variant transition-[background-color,color,transform] duration-200 hover:text-on-surface"
            }
          >
            <MarkIcon name={PERIOD_ICON[item.section]} size="sm" />
            {item.label}
          </PendingNavLink>
        );
      })}
    </nav>
  );
}

export function GuideLinks({ slug }: { slug: TropicalSignSlug }) {
  return <ExploreSignNav slug={slug} />;
}
