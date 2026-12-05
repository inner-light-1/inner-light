// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";

import type { TropicalSignSlug } from "@/features/daily/signSlugs";
import type { FaqItem } from "@/lib/seo/jsonld";
import { getContentRoot } from "@/shared/lib/contentRoot";

const SIGN_GUIDE_DIR = path.join(getContentRoot(), "data", "signs");
const FAQ_SECTION_HEADING = "## Common questions";

export type SignGuide = {
  sign: TropicalSignSlug;
  title: string;
  description: string;
  body: string;
  faqs: FaqItem[];
};

function requireString(value: unknown, field: string, file: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Sign guide ${file}: ${field} is required`);
  }
  return value.trim();
}

function splitBodyAndFaq(content: string): { body: string; faqSection: string } {
  const normalized = content.replace(/\r\n/g, "\n").trim();
  const idx = normalized.indexOf(`\n${FAQ_SECTION_HEADING}`);
  if (idx === -1) {
    throw new Error("Sign guide missing ## Common questions section");
  }
  const body = normalized.slice(0, idx).trim();
  const faqSection = normalized.slice(idx + FAQ_SECTION_HEADING.length + 1).trim();
  return { body, faqSection };
}

/** Parse FAQ block: **Question?** on its own line, answer on following line(s). */
export function parseSignGuideFaqs(faqSection: string): FaqItem[] {
  const items: FaqItem[] = [];
  let question: string | null = null;
  const answerParts: string[] = [];

  const flush = () => {
    if (!question) return;
    const answer = answerParts.join(" ").replace(/\s+/g, " ").trim();
    if (!answer) {
      throw new Error(`Sign guide FAQ "${question}": missing answer`);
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
      throw new Error(`Sign guide FAQ: text before first question: ${trimmed.slice(0, 40)}`);
    }
    answerParts.push(trimmed);
  }
  flush();
  return items;
}

function readSignGuideFile(slug: TropicalSignSlug): SignGuide {
  const file = `${slug}.md`;
  const filePath = path.join(SIGN_GUIDE_DIR, file);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Sign guide not found: ${filePath}`);
  }
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const sign = requireString(data.sign, "sign", file) as TropicalSignSlug;
  if (sign !== slug) {
    throw new Error(`Sign guide ${file}: frontmatter sign "${sign}" does not match filename`);
  }
  const { body, faqSection } = splitBodyAndFaq(content);
  const faqs = parseSignGuideFaqs(faqSection);
  if (!faqs.length) {
    throw new Error(`Sign guide ${file}: no FAQs parsed`);
  }
  return {
    sign,
    title: requireString(data.title, "title", file),
    description: requireString(data.description, "description", file),
    body,
    faqs,
  };
}

export function getSignGuide(slug: TropicalSignSlug): SignGuide {
  return readSignGuideFile(slug);
}

export function signGuideProseWordCount(guide: SignGuide): number {
  return guide.body
    .replace(/[#*_`-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}

export function assertAllSignGuidesPresent(slugs: TropicalSignSlug[]): void {
  const missing = slugs.filter((slug) => !fs.existsSync(path.join(SIGN_GUIDE_DIR, `${slug}.md`)));
  if (missing.length) {
    throw new Error(`Missing sign guides: ${missing.join(", ")}`);
  }
}
