// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { ExploreLink, MarkIcon } from "@/features/discovery/Discovery";
import { MARK_ICON_SIZE } from "@/features/chart/components/AstroIcon";
import { mergeExploreItems, type ExploreItem, type NextActionKey } from "@/features/discovery/catalog";

export type ContinueReadingLink = {
  href: string;
  label: string;
  description?: string;
  icon?: ExploreItem["icon"];
};

type ContinueReadingProps = {
  title?: string;
  links: ContinueReadingLink[];
  page?: NextActionKey;
  headingLevel?: 2 | 3;
  /** Drop cards that point at the current page. */
  exclude?: string | string[];
  eyebrow?: string;
};

/**
 * Shared “Continue reading” grid: MarkIcon (card size) + title + one-line
 * description + arrow. Replaces page-specific companion grids.
 */
export function ContinueReading({
  title = "Continue reading",
  links,
  page,
  headingLevel = 2,
  exclude,
  eyebrow,
}: ContinueReadingProps) {
  const skipped = new Set(
    (Array.isArray(exclude) ? exclude : exclude ? [exclude] : []).map((href) => href.split("#")[0]),
  );
  const items = mergeExploreItems(links, page).filter((item) => !skipped.has(item.href.split("#")[0]));
  if (items.length === 0) return null;
  const Heading = headingLevel === 3 ? "h3" : "h2";

  return (
    <nav aria-label={title || "Related links"}>
      {eyebrow ? (
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">{eyebrow}</p>
      ) : null}
      {title ? (
        <Heading
          className={`font-serif text-headline-md text-on-surface ${eyebrow ? "mt-1" : ""}`}
        >
          {title}
        </Heading>
      ) : null}
      <ul className={`grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 ${title || eyebrow ? "mt-4" : ""}`}>
        {items.map((item) => (
          <li key={`${item.label}|${item.href}`}>
            <ExploreLink {...item} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Section header with consistent circular MarkIcon badge (header size). */
export function SectionMarkHeading({
  icon,
  eyebrow,
  title,
  description,
  headingLevel = 2,
}: {
  icon: NonNullable<ExploreItem["icon"]>;
  eyebrow?: string;
  title: string;
  description?: string;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  return (
    <div className="flex items-start gap-3">
      <MarkIcon name={icon} size={MARK_ICON_SIZE.header} />
      <div className="min-w-0">
        {eyebrow ? (
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary">{eyebrow}</p>
        ) : null}
        <Heading className={`font-serif text-headline-md text-on-surface ${eyebrow ? "mt-1" : ""}`}>
          {title}
        </Heading>
        {description ? (
          <p className="mt-2 text-body-md text-on-surface-variant">{description}</p>
        ) : null}
      </div>
    </div>
  );
}
