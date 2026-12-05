// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { FaqItem } from "@/lib/seo/jsonld";

export type BlogPostMeta = {
  title: string;
  date: string;
  description: string;
  slug: string;
  /** Direct answer box (required for indexable posts). */
  answer: string;
  /** Visible “Updated” date YYYY-MM-DD (required). */
  updated: string;
  /** Read time from post body (~200 wpm, min 1). */
  readingMinutes: number;
  inShort: string[];
  faqs: FaqItem[];
};

export type BlogPost = BlogPostMeta & {
  content: string;
};
