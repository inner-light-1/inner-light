// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";
import type { ReactNode } from "react";

type CardLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  /** Optional accessible name when the visible text is not enough alone. */
  "aria-label"?: string;
};

/**
 * Single-destination card surface: the whole card is the link.
 * Do not nest other links or buttons inside — use a split layout instead.
 * Pass layout utilities (e.g. `flex flex-col`) via className.
 */
export function CardLink({
  href,
  children,
  className = "",
  "aria-label": ariaLabel,
}: CardLinkProps) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={[
        "group h-full text-left motion-safe:transition-colors",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </Link>
  );
}
