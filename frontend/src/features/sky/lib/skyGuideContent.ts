// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import fs from "node:fs";
import path from "node:path";

import type { FaqItem } from "@/lib/seo/jsonld";
import { getContentRoot } from "@/shared/lib/contentRoot";

const SKY_DIR = path.join(getContentRoot(), "data", "sky");
const FAQ_SECTION_HEADING = "## Common questions";

export type SkyGuideSlug = "moon-phase" | "retrogrades";

export type SkyGuide = {
  slug: SkyGuideSlug;
  body: string;
  faqs: FaqItem[];
};

function splitBodyAndFaq(content: string): { body: string; faqSection: string } {
  const normalized = content.replace(/\r\n/g, "\n").trim();
  const idx = normalized.indexOf(`\n${FAQ_SECTION_HEADING}`);
  if (idx === -1) {
    throw new Error("Sky guide missing ## Common questions section");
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
      throw new Error(`Sky guide ${file} FAQ "${question}": missing answer`);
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
      throw new Error(`Sky guide ${file} FAQ: text before first question`);
    }
    answerParts.push(trimmed);
  }
  flush();
  return items;
}

export function getSkyGuide(slug: SkyGuideSlug): SkyGuide {
  const file = `${slug}.md`;
  const filePath = path.join(SKY_DIR, file);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Sky guide not found: ${filePath}`);
  }
  const raw = fs.readFileSync(filePath, "utf8");
  const { body, faqSection } = splitBodyAndFaq(raw);
  const faqs = parseFaqs(faqSection, file);
  if (!faqs.length) {
    throw new Error(`Sky guide ${file}: no FAQs parsed`);
  }
  return { slug, body, faqs };
}
