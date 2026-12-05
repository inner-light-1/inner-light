// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { META_TITLE_MAX } from "@/lib/seo/metaLength";

/** Cut at a word boundary so the final title stays within META_TITLE_MAX. */
export function fitTitle(title: string, max = META_TITLE_MAX): string {
  const text = title.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const slice = text.slice(0, max);
  const at = slice.lastIndexOf(" ");
  return (at > 24 ? slice.slice(0, at) : slice).trimEnd();
}
