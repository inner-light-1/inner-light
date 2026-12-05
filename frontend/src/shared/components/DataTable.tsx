// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

type DataTableProps = {
  /** Visible caption / section title above the table. */
  caption?: string;
  /** Screen-reader-only table summary. */
  "aria-label"?: string;
  className?: string;
  /** Optional note below the table (ayanamsha, sources, etc.). */
  footer?: ReactNode;
  children: ReactNode;
};

/**
 * Responsive data table shell: zebra rows, horizontal scroll, sticky header.
 * Wraps design-system `.table-wrap` — use plain `<table>` inside children.
 */
export function DataTable({
  caption,
  "aria-label": ariaLabel,
  className,
  footer,
  children,
}: DataTableProps) {
  return (
    <figure className={className}>
      {caption ? (
        <figcaption className="mb-2 font-serif text-headline-sm text-on-surface">{caption}</figcaption>
      ) : null}
      <div className="table-wrap" role="region" aria-label={ariaLabel ?? caption}>
        {children}
      </div>
      {footer ? (
        <div className="mt-2 text-body-sm leading-relaxed text-on-surface-variant">{footer}</div>
      ) : null}
    </figure>
  );
}