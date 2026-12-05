// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { AuthorByline } from "@/features/marketing/components/AuthorByline";
import { formatBlogDate } from "@/features/blog/formatDate";

export type PageAnswerLink = {
  href: string;
  label: string;
};

type PageAnswerLeadProps = {
  /** One or two plain sentences above the fold. */
  answer: string;
  /** ISO date YYYY-MM-DD for the Updated line. */
  updated: string;
  related: PageAnswerLink[];
  /** When false, skip author/updated (caller already renders them). */
  showByline?: boolean;
};

/**
 * Above-the-fold plain answer, editorial byline, and a short related-link list.
 * Uses existing AuthorByline + journal date formatting. Does not change H1.
 */
export function PageAnswerLead({
  answer,
  updated,
  related,
  showByline = true,
}: PageAnswerLeadProps) {
  const links = related.slice(0, 5);
  return (
    <div className="mt-4 max-w-3xl space-y-3">
      <p className="text-body-md leading-relaxed text-on-surface">{answer}</p>
      {showByline ? (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <AuthorByline />
          <span className="text-outline" aria-hidden>
            ·
          </span>
          <p className="font-mono text-label-sm text-on-surface-variant">
            Updated <time dateTime={updated}>{formatBlogDate(updated)}</time>
          </p>
        </div>
      ) : null}
      {links.length ? (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-body-sm">
          {links.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="text-primary hover:underline">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
