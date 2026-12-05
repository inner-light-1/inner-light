// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";

import type { LearnArticle } from "@/features/learn/types";
import type { FaqItem } from "@/lib/seo/jsonld";
import { getContentRoot } from "@/shared/lib/contentRoot";

const LEARN_MD_DIR = path.join(getContentRoot(), "content", "learn");
const FAQ_HEADING = "## Frequently asked questions";

export const MARKDOWN_LEARN_SLUGS = [
  "natal-chart",
  "rising-sign",
  "moon-sign",
  "houses",
  "aspects",
  "transits",
  "synastry",
  "sidereal-vs-tropical",
  "numerology",
  "life-path",
  "kundli",
  "lagna",
  "nakshatras",
  "panchang",
  "vimshottari-dasha",
  "tithi",
  "grahas",
  "manglik-dosha",
  "ashta-koota",
  "how-to-read-a-vedic-chart",
  "lahiri-ayanamsha",
  "yogas",
  "yoga",
  "karana",
  "rahu-kala",
  "choghadiya",
  "destiny-number",
  "soul-urge",
  "personal-year",
  "lo-shu-grid",
  "pythagorean-vs-chaldean",
] as const;

export type MarkdownLearnSlug = (typeof MARKDOWN_LEARN_SLUGS)[number];

export type LearnMarkdownDoc = {
  slug: string;
  title: string;
  description: string;
  /** Markdown body without the FAQ section. */
  body: string;
  faqs: FaqItem[];
};

function requireString(value: unknown, field: string, file: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Learn markdown ${file}: ${field} is required`);
  }
  return value.trim();
}

function splitBodyAndFaq(content: string): { body: string; faqSection: string } {
  const normalized = content.replace(/\r\n/g, "\n").trim();
  const marker = `\n${FAQ_HEADING}`;
  const idx = normalized.indexOf(marker);
  if (idx === -1) {
    if (normalized.startsWith(FAQ_HEADING)) {
      return { body: "", faqSection: normalized.slice(FAQ_HEADING.length).trim() };
    }
    throw new Error(`Learn markdown missing ${FAQ_HEADING}`);
  }
  return {
    body: normalized.slice(0, idx).trim(),
    faqSection: normalized.slice(idx + marker.length).trim(),
  };
}

/** Parse FAQ block: ### Question, then answer paragraphs until the next ###. */
export function parseLearnFaqs(faqSection: string): FaqItem[] {
  const items: FaqItem[] = [];
  let question: string | null = null;
  const answerParts: string[] = [];

  const flush = () => {
    if (!question) return;
    const answer = answerParts.join(" ").replace(/\s+/g, " ").trim();
    if (!answer) {
      throw new Error(`Learn FAQ "${question}": missing answer`);
    }
    items.push({ question, answer });
    question = null;
    answerParts.length = 0;
  };

  for (const line of faqSection.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const heading = /^###\s+(.+)$/.exec(trimmed);
    if (heading) {
      flush();
      question = heading[1].trim();
      continue;
    }
    if (!question) {
      throw new Error(`Learn FAQ: text before first ### question: ${trimmed.slice(0, 40)}`);
    }
    answerParts.push(trimmed);
  }
  flush();
  return items;
}

const cache = new Map<string, LearnMarkdownDoc>();

/** Sample builds ship one learn markdown file; the rest fall back to catalog sections. */
let sampleContent: boolean | undefined;
function isSampleContent(): boolean {
  sampleContent ??=
    process.env.INNER_LIGHT_SAMPLE_CONTENT === "1" ||
    fs.existsSync(path.join(process.cwd(), ".sample-content"));
  return sampleContent;
}

export function hasLearnMarkdown(slug: string): boolean {
  return (MARKDOWN_LEARN_SLUGS as readonly string[]).includes(slug);
}

export function getLearnMarkdown(slug: string): LearnMarkdownDoc | null {
  if (!hasLearnMarkdown(slug)) return null;
  const cached = cache.get(slug);
  if (cached) return cached;

  const file = `${slug}.md`;
  const filePath = path.join(LEARN_MD_DIR, file);
  // Missing files must not throw: sitemap/indexPolicy and ISR lambdas can run
  // without content/learn if file tracing omitted the markdown. Pages fall back
  // to catalog sections via withLearnMarkdown.
  if (!fs.existsSync(filePath)) {
    if (!isSampleContent()) console.error(`[learnMarkdown] missing ${filePath}`);
    return null;
  }
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    const { data, content } = matter(raw);
    const frontSlug = requireString(data.slug, "slug", file);
    if (frontSlug !== slug) {
      throw new Error(`Learn markdown ${file}: slug "${frontSlug}" does not match filename`);
    }
    const { body, faqSection } = splitBodyAndFaq(content);
    const faqs = parseLearnFaqs(faqSection);
    if (!faqs.length) {
      throw new Error(`Learn markdown ${file}: no FAQs parsed`);
    }
    const doc: LearnMarkdownDoc = {
      slug: frontSlug,
      title: requireString(data.title, "title", file),
      description: requireString(data.description, "description", file),
      body,
      faqs,
    };
    cache.set(slug, doc);
    return doc;
  } catch (error) {
    console.error(`[learnMarkdown] failed to load ${file}:`, error);
    return null;
  }
}

export function learnMarkdownProseText(doc: LearnMarkdownDoc): string {
  return [
    doc.description,
    doc.body,
    ...doc.faqs.flatMap((f) => [f.question, f.answer]),
  ].join("\n");
}

/** Overlay markdown title/description/body/faqs onto a catalog article. */
export function withLearnMarkdown(article: LearnArticle): LearnArticle {
  const doc = getLearnMarkdown(article.slug);
  if (!doc) return article;
  return {
    ...article,
    title: doc.title,
    description: doc.description,
    sections: [],
    faqs: doc.faqs,
    markdownBody: doc.body,
  };
}
