// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import { getContentRoot } from "@/shared/lib/contentRoot";

const TRUST_MD_DIR = path.join(getContentRoot(), "content", "trust");

export const TRUST_PAGE_SLUGS = ["about", "methodology", "editorial-policy"] as const;

export type TrustPageSlug = (typeof TRUST_PAGE_SLUGS)[number];

export type TrustMarkdownDoc = {
  slug: TrustPageSlug;
  title: string;
  description: string;
  body: string;
};

function requireString(value: unknown, field: string, file: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Trust markdown ${file}: ${field} is required`);
  }
  return value.trim();
}

const cache = new Map<TrustPageSlug, TrustMarkdownDoc>();

export function getTrustMarkdown(slug: TrustPageSlug): TrustMarkdownDoc {
  const cached = cache.get(slug);
  if (cached) return cached;

  const file = `${slug}.md`;
  const filePath = path.join(TRUST_MD_DIR, file);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Trust markdown not found: ${filePath}`);
  }
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const doc: TrustMarkdownDoc = {
    slug,
    title: requireString(data.title, "title", file),
    description: requireString(data.description, "description", file),
    body: content.trim(),
  };
  cache.set(slug, doc);
  return doc;
}
