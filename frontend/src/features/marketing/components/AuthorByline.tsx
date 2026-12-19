// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { AUTHOR_ABOUT_PATH, AUTHOR_NAME } from "@/shared/config/author";

type AuthorBylineProps = {
  className?: string;
};

/** Visible author credit linking to the author profile page. */
export function AuthorByline({ className }: AuthorBylineProps) {
  const base =
    "inline-block font-mono text-label-sm uppercase tracking-wider text-secondary hover:text-on-surface";
  return (
    <span className={className ? `${base} ${className}` : base}>
      By{" "}
      <Link href={AUTHOR_ABOUT_PATH} className="underline-offset-2 hover:underline">
        {AUTHOR_NAME}
      </Link>
    </span>
  );
}
