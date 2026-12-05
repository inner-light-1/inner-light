// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import "server-only";

import { isPlaceholderBlogPost } from "@/features/blog/placeholders";
import { readingMinutesFromBody } from "@/features/blog/readingMinutes";
import type { BlogPost, BlogPostMeta } from "@/features/blog/types";
import type { FaqItem } from "@/lib/seo/jsonld";
import { getContentRoot } from "@/shared/lib/contentRoot";

export { isPlaceholderBlogPost } from "@/features/blog/placeholders";

const BLOG_DIR = path.join(getContentRoot(), "content", "blog");
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function requireString(value: unknown, field: string, file: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Blog post ${file}: ${field} is required`);
  }
  return value.trim();
}

function toIsoDate(value: unknown, file: string, field: string): string {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  }
  if (value instanceof Date && !Number.isNaN(value.valueOf())) {
    return `${value.getUTCFullYear()}-${pad2(value.getUTCMonth() + 1)}-${pad2(value.getUTCDate())}`;
  }
  throw new Error(`Blog post ${file}: ${field} must be YYYY-MM-DD`);
}

function parseInShort(value: unknown, file: string): string[] {
  if (value == null) return [];
  if (!Array.isArray(value)) {
    throw new Error(`Blog post ${file}: inShort must be a string array`);
  }
  return value.map((item, index) => {
    if (typeof item !== "string" || !item.trim()) {
      throw new Error(`Blog post ${file}: inShort[${index}] must be a non-empty string`);
    }
    return item.trim();
  });
}

function parseFaqs(value: unknown, file: string): FaqItem[] {
  if (value == null) return [];
  if (!Array.isArray(value)) {
    throw new Error(`Blog post ${file}: faq must be an array`);
  }
  return value.map((item, index) => {
    if (!item || typeof item !== "object") {
      throw new Error(`Blog post ${file}: faq[${index}] must be an object`);
    }
    const row = item as Record<string, unknown>;
    return {
      question: requireString(row.question ?? row.q, `faq[${index}].question`, file),
      answer: requireString(row.answer ?? row.a, `faq[${index}].answer`, file),
    };
  });
}

function readPostFile(filename: string): BlogPost {
  const raw = fs.readFileSync(path.join(BLOG_DIR, filename), "utf8");
  const { data, content } = matter(raw);
  const slug = requireString(data.slug, "slug", filename);
  if (!SLUG_PATTERN.test(slug)) {
    throw new Error(`Blog post ${filename}: slug must be lowercase kebab-case`);
  }
  const date = toIsoDate(data.date ?? data.published, filename, "date");
  const updated = toIsoDate(data.updated ?? data.date ?? data.published, filename, "updated");
  const answer = requireString(data.answer, "answer", filename);
  const body = content.trim();
  return {
    title: requireString(data.title, "title", filename),
    date,
    updated,
    description: requireString(data.description, "description", filename),
    slug,
    answer,
    readingMinutes: readingMinutesFromBody(body),
    inShort: parseInShort(data.inShort ?? data.in_short, filename),
    faqs: parseFaqs(data.faq ?? data.faqs, filename),
    content: body,
  };
}

export function listBlogPosts(): BlogPost[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  const files = fs.readdirSync(BLOG_DIR).filter((name) => name.endsWith(".mdx") || name.endsWith(".md"));
  const posts = files.map(readPostFile);
  const seen = new Set<string>();
  for (const post of posts) {
    if (seen.has(post.slug)) {
      throw new Error(`Duplicate blog slug: ${post.slug}`);
    }
    seen.add(post.slug);
  }
  return posts.sort((a, b) => {
    if (a.date === b.date) return a.slug.localeCompare(b.slug);
    return a.date < b.date ? 1 : -1;
  });
}

export function listBlogMeta(): BlogPostMeta[] {
  return listBlogPosts().map((post) => ({
    title: post.title,
    date: post.date,
    description: post.description,
    slug: post.slug,
    answer: post.answer,
    updated: post.updated,
    readingMinutes: post.readingMinutes,
    inShort: post.inShort,
    faqs: post.faqs,
  }));
}

export function getBlogPost(slug: string): BlogPost | undefined {
  return listBlogPosts().find((post) => post.slug === slug);
}

/** Hard-fail when an indexable post is missing answer/updated (used by prebuild). */
export function assertBlogFrontmatterComplete(posts: BlogPost[] = listBlogPosts()): void {
  const failures: string[] = [];
  for (const post of posts) {
    if (isPlaceholderBlogPost(post.slug)) continue;
    if (!post.answer?.trim()) failures.push(`${post.slug}: missing answer`);
    if (!post.updated?.trim()) failures.push(`${post.slug}: missing updated`);
  }
  if (failures.length) {
    throw new Error(`Blog frontmatter incomplete:\n${failures.map((f) => `  - ${f}`).join("\n")}`);
  }
}
