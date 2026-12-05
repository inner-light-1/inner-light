// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";

import type { FaqItem } from "@/lib/seo/jsonld";
import { getContentRoot } from "@/shared/lib/contentRoot";

const FESTIVAL_ARTICLE_DIR = path.join(getContentRoot(), "data", "festivals");
const FAQ_SECTION_HEADING = "## Common questions";

/** Guide slugs that render full markdown articles below the timing blocks. */
export const FESTIVAL_ARTICLE_SLUGS = [
  "dhanteras",
  "naraka-chaturdashi",
  "govardhan-puja",
  "karwa-chauth-2026",
  "bhai-dooj",
  "prabodhini-ekadashi-2026",
  "papankusha-ekadashi-2026",
] as const;

export type FestivalArticleSlug = (typeof FESTIVAL_ARTICLE_SLUGS)[number];

export type FestivalArticle = {
  slug: FestivalArticleSlug;
  title: string;
  description: string;
  body: string;
  faqs: FaqItem[];
};

function requireString(value: unknown, field: string, file: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Festival article ${file}: ${field} is required`);
  }
  return value.trim();
}

function splitBodyAndFaq(content: string): { body: string; faqSection: string } {
  const normalized = content.replace(/\r\n/g, "\n").trim();
  const idx = normalized.indexOf(`\n${FAQ_SECTION_HEADING}`);
  if (idx === -1) {
    throw new Error("Festival article missing ## Common questions section");
  }
  return {
    body: normalized.slice(0, idx).trim(),
    faqSection: normalized.slice(idx + FAQ_SECTION_HEADING.length + 1).trim(),
  };
}

function parseFaqs(faqSection: string, file: string): FaqItem[] {
  const items: FaqItem[] = [];
  let question: string | null = null;
  const answerParts: string[] = [];

  const flush = () => {
    if (!question) return;
    const answer = answerParts.join(" ").replace(/\s+/g, " ").trim();
    if (!answer) {
      throw new Error(`Festival article ${file} FAQ "${question}": missing answer`);
    }
    items.push({ question, answer });
    question = null;
    answerParts.length = 0;
  };

  for (const line of faqSection.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const bold = /^\*\*(.+)\*\*$/.exec(trimmed);
    if (bold) {
      flush();
      question = bold[1].trim();
      continue;
    }
    if (!question) {
      throw new Error(`Festival article ${file} FAQ: text before first question`);
    }
    answerParts.push(trimmed);
  }
  flush();
  return items;
}

function loadAllArticles(): Map<string, FestivalArticle> {
  const map = new Map<string, FestivalArticle>();
  if (!fs.existsSync(FESTIVAL_ARTICLE_DIR)) return map;
  for (const name of fs.readdirSync(FESTIVAL_ARTICLE_DIR)) {
    if (!name.endsWith(".md")) continue;
    const filePath = path.join(FESTIVAL_ARTICLE_DIR, name);
    const raw = fs.readFileSync(filePath, "utf8");
    const { data, content } = matter(raw);
    const slug = requireString(data.slug, "slug", name);
    if (!(FESTIVAL_ARTICLE_SLUGS as readonly string[]).includes(slug)) continue;
    const { body, faqSection } = splitBodyAndFaq(content);
    const faqs = parseFaqs(faqSection, name);
    if (!faqs.length) {
      throw new Error(`Festival article ${name}: no FAQs parsed`);
    }
    map.set(slug, {
      slug: slug as FestivalArticleSlug,
      title: requireString(data.title, "title", name),
      description: requireString(data.description, "description", name),
      body,
      faqs,
    });
  }
  return map;
}

let cache: Map<string, FestivalArticle> | null = null;

function articles(): Map<string, FestivalArticle> {
  if (!cache) cache = loadAllArticles();
  return cache;
}

export function getFestivalArticle(slug: string): FestivalArticle | undefined {
  return articles().get(slug);
}

export function requireFestivalArticle(slug: FestivalArticleSlug): FestivalArticle {
  const article = getFestivalArticle(slug);
  if (!article) {
    throw new Error(`Missing festival article for slug ${slug}`);
  }
  return article;
}

export function hasFestivalArticle(slug: string): boolean {
  return articles().has(slug);
}
