// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { ContinueReading, type ContinueReadingLink } from "@/features/content/components/ContinueReading";
import type { NextActionKey } from "@/features/discovery/catalog";

export type RelatedLink = ContinueReadingLink;

type RelatedLinksProps = {
  title?: string;
  links: RelatedLink[];
  page?: NextActionKey;
  headingLevel?: 2 | 3;
  /** Drop cards that point at the current page. */
  exclude?: string | string[];
};

/** @deprecated Prefer ContinueReading — kept as a thin alias for existing call sites. */
export function RelatedLinks(props: RelatedLinksProps) {
  return <ContinueReading {...props} />;
}
