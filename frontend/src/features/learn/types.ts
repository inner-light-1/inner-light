// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { EditorialSection } from "@/features/content/components/EditorialSections";
import type { RelatedLink } from "@/features/content/components/RelatedLinks";
import type { FaqItem } from "@/lib/seo/jsonld";

export type LearnGroup = "vedic" | "panchang" | "western" | "numerology";

export type LearnArticle = {
  slug: string;
  title: string;
  kicker: string;
  description: string;
  group: LearnGroup;
  sections: EditorialSection[];
  related: RelatedLink[];
  faqs: FaqItem[];
  /**
   * When set (from content/learn/*.md), the article body is rendered as markdown
   * instead of EditorialSections. FAQs still use FaqList + FAQPage JSON-LD.
   */
  markdownBody?: string;
};
