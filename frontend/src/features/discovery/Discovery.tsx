// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import {
  AstroIcon,
  MARK_ICON_SIZE,
  ToneBadge,
  type AstroIconSize,
} from "@/features/chart/components/AstroIcon";
import { CardLink } from "@/features/content/components/CardLink";
import { TROPICAL_SIGN_SLUGS, signKeyFromTropicalSlug, type TropicalSignSlug } from "@/features/daily/signSlugs";
import {
  MARK_TONE,
  type ExploreIconName,
  type ExploreItem,
} from "@/features/discovery/catalog";
import type { HoroscopeGuide, HoroscopePeriod } from "@/features/horoscope/dates";
import { GUIDE_NAV, horoscopePath } from "@/features/horoscope/paths";
import { PendingNavLink } from "@/shared/components/PendingNavLink";
import { SIGNS } from "@/shared/i18n/labels";

const MARK_GLYPH = { sm: "h-3 w-3", md: "h-3.5 w-3.5", lg: "h-4 w-4" } as const;

function MarkSvg({ name, size }: { name: ExploreIconName; size: AstroIconSize }) {
  const cls = `${MARK_GLYPH[size]} stroke-current`;
  switch (name) {
    case "sun":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <circle strokeWidth="1.5" cx="8" cy="8" r="2.4" />
          <path strokeWidth="1.5" d="M8 2v1.6M8 12.4V14M2 8h1.6M12.4 8H14M3.8 3.8l1.1 1.1M11.1 11.1l1.1 1.1M3.8 12.2l1.1-1.1M11.1 4.9l1.1-1.1" />
        </svg>
      );
    case "heart":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path strokeWidth="1.5" strokeLinejoin="round" d="M8 13.5S2.5 9.8 2.5 5.8A2.8 2.8 0 0 1 8 4.2a2.8 2.8 0 0 1 5.5 1.6c0 4-5.5 7.7-5.5 7.7Z" />
        </svg>
      );
    case "briefcase":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path strokeWidth="1.5" d="M3 6h10v7H3zM6 6V4.5h4V6M3 9h10" />
        </svg>
      );
    case "coins":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <ellipse strokeWidth="1.5" cx="6.5" cy="9" rx="3.5" ry="3" />
          <path strokeWidth="1.5" d="M9 7.2c.9-.4 2.2-.5 3.2.2 1.3.9 1.5 2.6.4 3.8-.8.8-2 .9-3 .6" />
        </svg>
      );
    case "pulse":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path strokeWidth="1.5" d="M2 8h2.2l1.3-3.2L8.2 12l1.8-4H14" />
        </svg>
      );
    case "chart":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <circle strokeWidth="1.5" cx="8" cy="8" r="5.5" />
          <path strokeWidth="1.5" d="M8 2.5v11M2.5 8h11M8 8 12 5" />
        </svg>
      );
    case "vedic":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path strokeWidth="1.5" d="M8 2.5 13.5 8 8 13.5 2.5 8zM8 2.5v11M2.5 8h11" />
        </svg>
      );
    case "grid":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path strokeWidth="1.5" d="M3 3h10v10H3zM8 3v10M3 8h10" />
        </svg>
      );
    case "moon":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path strokeWidth="1.5" strokeLinejoin="round" d="M10 2.8A5.2 5.2 0 1 0 13.2 9 4.2 4.2 0 0 1 10 2.8Z" />
        </svg>
      );
    case "retrograde":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <circle strokeWidth="1.5" cx="8" cy="8" r="3" />
          <path strokeWidth="1.5" d="M8 2.8a5.2 5.2 0 0 0-4.6 7.6M4.2 8.8 3.4 10.4 5.4 10.8" />
        </svg>
      );
    case "calendar":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path strokeWidth="1.5" d="M3 5h10v8H3zM3 8h10M6 3v3M10 3v3" />
        </svg>
      );
    case "clock":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <circle strokeWidth="1.5" cx="8" cy="8" r="5.5" />
          <path strokeWidth="1.5" d="M8 5v3.2L10.2 10" />
        </svg>
      );
    case "warning":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path strokeWidth="1.5" strokeLinejoin="round" d="M8 3 14 13.5H2z" />
          <path strokeWidth="1.5" d="M8 6.8v3M8 11.6v.2" />
        </svg>
      );
    case "numbers":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path strokeWidth="1.5" d="M5 3v10M11 3v10M3 6h10M3 10h10" />
        </svg>
      );
    case "connection":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <circle strokeWidth="1.5" cx="5.5" cy="8" r="3" />
          <circle strokeWidth="1.5" cx="10.5" cy="8" r="3" />
        </svg>
      );
    case "orbit":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <circle strokeWidth="1.5" cx="8" cy="8" r="2" />
          <ellipse strokeWidth="1.5" cx="8" cy="8" rx="6.5" ry="3" />
          <path strokeWidth="1.5" d="M8 5v-2" />
        </svg>
      );
    case "sunrise":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path strokeWidth="1.5" d="M2 11.5h12M8 9.5V4M5.5 6.5 8 4l2.5 2.5" />
          <path strokeWidth="1.5" d="M3.5 9.5A4.5 4.5 0 0 1 12.5 9.5" />
        </svg>
      );
    case "sunset":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path strokeWidth="1.5" d="M2 11.5h12M8 4v5.5M5.5 7 8 9.5 10.5 7" />
          <path strokeWidth="1.5" d="M3.5 9.5A4.5 4.5 0 0 1 12.5 9.5" />
        </svg>
      );
    case "external":
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path strokeWidth="1.5" d="M6.5 3.5H3.5v9h9v-3M9 3.5h3.5V7M7.5 8.5 12.5 3.5" />
        </svg>
      );
    default:
      return (
        <svg className={cls} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path strokeWidth="1.5" d="M8 2.5 8.8 6.2 12.5 7 8.8 7.8 8 11.5 7.2 7.8 3.5 7l3.7-.8Z" />
        </svg>
      );
  }
}

/**
 * Circular colored MarkIcon badge. Prefer role sizes via MARK_ICON_SIZE:
 * header (lg), card (md), footer (sm) — one scale sitewide.
 */
export function MarkIcon({
  name,
  size = MARK_ICON_SIZE.card,
  label,
}: {
  name: ExploreIconName;
  size?: AstroIconSize;
  label?: string;
}) {
  return (
    <ToneBadge tone={MARK_TONE[name]} size={size} label={label}>
      <MarkSvg name={name} size={size} />
    </ToneBadge>
  );
}

export { MARK_ICON_SIZE };

/** Thin line glyph without the tone badge — for inline labels and table rows. */
export function MarkGlyph({
  name,
  size = "md",
  className = "text-secondary",
}: {
  name: ExploreIconName;
  size?: AstroIconSize;
  className?: string;
}) {
  return (
    <span className={`inline-flex shrink-0 ${className}`} aria-hidden>
      <MarkSvg name={name} size={size} />
    </span>
  );
}

const relatedCardClass =
  "group flex items-start gap-3 border border-outline-variant bg-surface-container-lowest p-3 text-left motion-safe:transition-colors hover:border-primary hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function ExploreLink({ href, label, description, icon }: ExploreItem) {
  return (
    <CardLink href={href} className={relatedCardClass}>
      <MarkIcon name={icon ?? "sparkle"} size={MARK_ICON_SIZE.card} />
      <span className="min-w-0 flex-1">
        <span className="block text-body-md font-medium text-on-surface group-hover:text-primary">
          {label}
        </span>
        {description ? (
          <span className="mt-0.5 line-clamp-1 block text-body-sm text-on-surface-variant">
            {description}
          </span>
        ) : null}
      </span>
      <span
        aria-hidden
        className="mt-0.5 text-secondary motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
      >
        →
      </span>
    </CardLink>
  );
}

function signName(slug: TropicalSignSlug): string {
  const key = signKeyFromTropicalSlug(slug);
  return key ? SIGNS[key].english : slug;
}

export function ZodiacStrip({
  slug,
  section,
}: {
  slug: TropicalSignSlug;
  section?: HoroscopePeriod | HoroscopeGuide;
}) {
  return (
    <nav aria-label="Change sign" className="mt-6">
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:overflow-visible sm:px-0">
        <ul className="flex w-max gap-1 bg-surface-container-high p-1 sm:w-full sm:flex-wrap">
          {TROPICAL_SIGN_SLUGS.map((item) => {
            const name = signName(item);
            const active = item === slug;
            return (
              <li key={item}>
                <PendingNavLink
                  href={horoscopePath(item, section === "today" ? undefined : section)}
                  showInlineLoader={false}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "flex min-h-11 min-w-[4.5rem] flex-col items-center justify-center gap-1 px-2.5 py-2 motion-safe:transition-colors",
                    active
                      ? "bg-surface-container-lowest text-primary ring-1 ring-inset ring-primary"
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface",
                  ].join(" ")}
                >
                  <AstroIcon kind="sign" value={name} size="lg" />
                  <span className="font-mono text-label-sm uppercase tracking-wider">{name}</span>
                </PendingNavLink>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

const EXPLORE_EXTRA: { href: string; label: string; icon: ExploreIconName }[] = [
  { href: "/astrology/western-natal-chart", label: "Natal Chart", icon: "chart" },
  { href: "/numerology", label: "Numerology", icon: "numbers" },
];

const GUIDE_ICON: Record<string, ExploreIconName> = {
  "Sign profile": "sun",
  Compatibility: "heart",
};

export function ExploreSignNav({ slug }: { slug: TropicalSignSlug }) {
  const key = signKeyFromTropicalSlug(slug);
  const name = key ? SIGNS[key].english : slug;
  const items = [
    ...GUIDE_NAV.map((item) => ({
      href: item.href(slug),
      label: item.label,
      icon: GUIDE_ICON[item.label] ?? ("sparkle" as ExploreIconName),
    })),
    ...EXPLORE_EXTRA,
  ];
  return (
    <nav aria-label={`Explore ${name}`}>
      <h2 className="font-serif text-headline-md text-on-surface">Explore {name}</h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={`${item.label}|${item.href}`}>
            <Link
              href={item.href}
              className="inline-flex items-center gap-2 border border-outline-variant bg-surface-container-lowest px-3 py-2 text-label-sm text-on-surface motion-safe:transition-colors hover:border-primary hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <MarkIcon name={item.icon} size="sm" />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
